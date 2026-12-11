// ================= 2.62 Nutrition Coffee — طبقة الصوت: LiveKit Cloud أو WebRTC مباشر بـ TURN
// الخادم (nc_do.mjs ‏/av) بيختار طريقة واحدة للغرفة كلها:
//   - «lk»: لو LiveKit مضبوط على الخادم والحصة الشهرية لسه فيها (LiveKit بيوصّل الصوت، وإحنا بنرسم الطاولة والأزرار).
//   - «mesh»: اتصال مباشر بين المتصفحات، ومعاه بيانات TURN قصيرة العمر من Cloudflare Realtime لو مضبوطة (للشبكات المقفولة).
// الحلقات الصوتية نفس الحلقات في الحالتين (AnalyserNode على المسار نفسه). المكتبة بتتحمّل بس لما الغرفة تكون على LiveKit.
// اختبار إجبار TURN: localStorage «nc.relay» = 1 أو ?ncrelay=1 ← iceTransportPolicy: relay (لو الصوت اشتغل كده يبقى TURN شغال فعلاً).
function ncRelayOnly() { try { return localStorage.getItem('nc.relay') === '1' || /[?&#]ncrelay=1/.test(location.href); } catch (e) { return false; } }
// 2.65 مصفوفة الصوت: الخادم بيختار للطاولة Stream أو Daily أو LiveKit (أو مباشر)، والمتصفح بيفتكر أنهي موفّر نجح أو فشل على شبكته (nc.avnet)
var NC_PROV = { st: 'Stream', dy: 'Daily', lk: 'LiveKit' };
function ncVoNet() { try { return JSON.parse(localStorage.getItem('nc.avnet') || '{}') || {}; } catch (e) { return {}; } }
function ncVoMark(k, good) { if (!NC_PROV[k]) return; var o = ncVoNet(); o[k] = { ok: good ? Date.now() : (o[k] && o[k].ok) || 0, bad: good ? 0 : Date.now() }; try { localStorage.setItem('nc.avnet', JSON.stringify(o)); } catch (e) { /* */ } }
function ncVoQs() { var o = ncVoNet(), ok = [], bad = [], t = Date.now(); Object.keys(NC_PROV).forEach(function (k) { var x = o[k]; if (!x) return; if (x.bad && t - x.bad < 3 * 864e5) bad.push(k); else if (x.ok) ok.push(k); }); return (ok.length ? '&ok=' + ok.join(',') : '') + (bad.length ? '&bad=' + bad.join(',') : ''); }
function ncVoInit() {
  var r = NR; if (!r || !r.me) return; r.via = ''; if (r.sfu) ncSfuStop(r);
  ncApi('GET', '/room/' + r.id + '/av?pid=' + r.me.id + (r.key ? '&k=' + r.key : '') + ncVoQs()).then(function (j) {
    if (NR !== r) return;
    if (j.via === 'st' && j.token) return ncStStart(j); if (j.via === 'dy' && j.url && j.token) return ncDyStart(j); if (j.via === 'lk' && j.url && j.token) return ncLkStart(j);
    ncVoMesh(j.ice, j.turn);
  }, function () { if (NR === r) ncVoMesh(null, false); });
}
function ncSfuOk(r, k, stop, mic) { r.sfu = { k: k, stop: stop, mic: mic, t: Date.now() }; ncVoMark(k, true); r.sfuFails = 0; }
function ncSfuStop(r) { var s = r.sfu; r.sfu = null; if (s) try { s.stop(); } catch (e) { /* */ } if (r.sfuEls) Object.keys(r.sfuEls).forEach(ncSfuGone); }
function ncSfuFail(r, k) {                                            // مش قادرين نوصل للموفّر من الشبكة دي: نبلّغ الخادم، وهو يقرر ينقل الطاولة كلها ولا لأ
  if (NR !== r || (r._ff && r._ff.k === k && Date.now() - r._ff.t < 8000)) return; r._ff = { k: k, t: Date.now() }; ncSfuStop(r); ncVoMark(k, false); r.sfuFails = (r.sfuFails || 0) + 1;
  ncApi('POST', '/room/' + r.id + '/avfail?pid=' + r.me.id + '&via=' + k + (r.key ? '&k=' + r.key : '')).then(function (j) {
    if (NR !== r) return; if (j.moved) return;                         // الكل هيستلم avmove ويعيد الاتصال
    if (j.solo) ncToast('صوت ' + NC_PROV[k] + ' مش واصل من شبكتك، والباقيين شغالين عليه. جرّب نت تاني (داتا الموبايل مثلاً) — بنحاول تاني.', 'err');
    setTimeout(function () { if (NR === r && !r.sfu) ncVoInit(); }, Math.min(30000, 4000 * r.sfuFails));
  }, function () { setTimeout(function () { if (NR === r && !r.sfu) ncVoInit(); }, 6000); });
}
function ncSfuGone(id) { var r = NR; if (!r || !r.sfuEls || !r.sfuEls[id]) return; var x = r.sfuEls[id]; try { if (x.unbind) x.unbind(); } catch (e) { /* */ } try { x.el.remove(); } catch (e) { /* */ } delete r.sfuEls[id]; if (r.an[id]) { try { r.an[id].src.disconnect(); } catch (e) { /* */ } delete r.an[id]; } }
function ncSfuEl(id) { var r = NR; r.sfuEls = r.sfuEls || {}; if (!r.sfuEls[id]) { var el = document.createElement('audio'); el.autoplay = true; el.setAttribute('playsinline', ''); el.style.display = 'none'; document.body.appendChild(el); r.sfuEls[id] = { el: el }; } return r.sfuEls[id]; }
function ncWithin(p, ms) { return new Promise(function (res, rej) { var d = setTimeout(function () { rej(new Error('timeout')); }, ms); p.then(function (v) { clearTimeout(d); res(v); }, function (e) { clearTimeout(d); rej(e); }); }); }
// ---------- Stream (نوع مكالمة «zenhanc»: صوت بس، والخادم بيدي ويسحب إذن الكلام)
// ---------- تنقية صوت المايك الخارج (RNNoise داخل المتصفح؛ لو فشل لأي سبب بنبعت المايك زي ما هو). nc.nodn=1 يوقفها
var NC_SIMD = [0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11], ncDnBin = null;
function ncDn(ms) {
  var none = { ms: ms, stop: function () { /* */ } }, AC = window.AudioContext || window.webkitAudioContext, ac;
  try { if (localStorage.getItem('nc.nodn') === '1') return Promise.resolve(none); } catch (e) { /* */ }
  if (!AC || !window.AudioWorkletNode || !window.WebAssembly || !ms || !ms.getAudioTracks().length) return Promise.resolve(none);
  try { ac = new AC({ sampleRate: 48000 }); } catch (e) { return Promise.resolve(none); }
  var close = function () { try { ac.close(); } catch (e) { /* */ } };
  if (ac.sampleRate !== 48000 || !ac.audioWorklet) { close(); return Promise.resolve(none); }
  if (!ncDnBin) { var simd = false; try { simd = WebAssembly.validate(new Uint8Array(NC_SIMD)); } catch (e) { /* */ }
    ncDnBin = fetch(ncVendor() + (simd ? 'rnnoise_simd.wasm' : 'rnnoise.wasm')).then(function (x) { if (!x.ok) throw new Error('wasm'); return x.arrayBuffer(); });
    ncDnBin['catch'](function () { ncDnBin = null; }); }
  return ncWithin(Promise.all([ac.audioWorklet.addModule(ncVendor() + 'rnnoise-worklet.js'), ncDnBin, ac.resume(), ac.audioWorklet.addModule(ncVendor() + 'nc-gate-worklet.js').then(function () { return 1; }, function () { return 0; })]), 6000).then(function (x) {
    if (ac.state !== 'running') throw new Error('suspended');
    var src = ac.createMediaStreamSource(ms), hp = ac.createBiquadFilter(), dst = ac.createMediaStreamDestination(),
      dn = new AudioWorkletNode(ac, '@sapphi-red/web-noise-suppressor/rnnoise', { channelCount: 1, channelCountMode: 'explicit', processorOptions: { maxChannels: 1, wasmBinary: x[1].slice(0) } });
    hp.type = 'highpass'; hp.frequency.value = 80; hp.channelCount = 1; hp.channelCountMode = 'explicit';
    var lp = ac.createBiquadFilter(), gt = null; lp.type = 'lowpass'; lp.frequency.value = 8000;   // الوش العالي أغلبه فوق ٨ كيلوهرتز
    try { if (x[3] && localStorage.getItem('nc.nogate') !== '1') gt = new AudioWorkletNode(ac, 'nc-gate', { channelCount: 1, channelCountMode: 'explicit' }); } catch (e) { gt = null; }
    src.connect(hp); hp.connect(dn); if (gt) { dn.connect(gt); gt.connect(lp); } else dn.connect(lp); lp.connect(dst); NC_DN = gt ? 2 : 1;
    return { ms: dst.stream, stop: function () { try { dn.port.postMessage('destroy'); src.disconnect(); } catch (e) { /* */ } dst.stream.getTracks().forEach(function (t) { t.stop(); }); close(); } };
  })['catch'](function () { close(); NC_DN = 0; return none; });
}
var NC_DN = -1;
function ncStStart(j) {
  var r = NR; r.via = 'st'; r.sigq = []; Object.keys(r.pcs).forEach(ncPcClose); clearInterval(r.useT);
  ncScript(ncVendor() + 'stream-video.min.js', function () { return !!window.NcStream; }).then(function () {
    if (NR !== r) return; var client = new window.NcStream.StreamVideoClient({ apiKey: j.key, user: j.user, token: j.token, options: { logLevel: 'error' } }), call = client.call(j.type, j.call), subs = [], left = false;
    var stop = function () { left = true; subs.forEach(function (s) { try { s.unsubscribe(); } catch (e) { /* */ } }); call.leave()['catch'](function () { /* */ }).then(function () { return client.disconnectUser(); })['catch'](function () { /* */ }); };
    var mic = function (on) { var m = call.microphone; (on ? m.enable() : m.disable())['catch'](function () { if (on) ncToast('خادم الصوت لسه ماسمحلكش بالكلام — جرّب تاني بعد ثواني', 'err'); }); };
    r.stCall = call; try { call.microphone.registerFilter(function (ms) { var p = ncDn(ms); return { output: p.then(function (d) { return d.ms; }), stop: function () { p.then(function (d) { d.stop(); }); } }; }); } catch (e) { /* */ }
    return ncWithin(call.camera.disable()['catch'](function () { /* */ }).then(function () { return call.microphone.disable()['catch'](function () { /* */ }); }).then(function () { return call.join({ create: false }); }), 20000).then(function () {
      if (NR !== r) { stop(); return; } ncSfuOk(r, 'st', stop, mic);
      subs.push(call.state.participants$.subscribe(function (ps) {
        var seen = {};
        ps.forEach(function (p) { if (p.isLocalParticipant) return; var id = p.userId; seen[id] = 1; var x = ncSfuEl(id);
          if (!x.unbind) x.unbind = call.bindAudioElement(x.el, p.sessionId) || function () { /* */ };
          if (p.audioStream && x.ms !== p.audioStream) { x.ms = p.audioStream; ncAnalyse(id, p.audioStream); } });
        Object.keys(r.sfuEls || {}).forEach(function (id) { if (!seen[id]) ncSfuGone(id); });
      }));
      subs.push(call.state.callingState$.subscribe(function (st) { if (left || NR !== r || r.sfu === null) return; if (st === 'left' || st === 'reconnecting-failed') { ncSend({ t: 'av', via: 'st', on: 0 }); ncSfuFail(r, 'st'); } }));
      ncSend({ t: 'av', via: 'st', on: 1 }); if (r.micOn) mic(true); ncPeopleUi();
    }, function (e) { try { stop(); } catch (e2) { /* */ } throw e; });
  })['catch'](function () { if (NR === r && r.via === 'st') ncSfuFail(r, 'st'); });
}
// ---------- Daily (ملف المكالمة متخزّن عندنا في /vendor/daily، والإذن من رمز الدخول)
function ncDyStart(j) {
  var r = NR; r.via = 'dy'; r.sigq = []; Object.keys(r.pcs).forEach(ncPcClose); clearInterval(r.useT);
  ncScript(ncVendor() + 'daily.js', function () { return !!window.DailyIframe; }).then(function () {
    if (NR !== r) return; var left = false, co = window.DailyIframe.createCallObject({ audioSource: true, videoSource: false, subscribeToTracksAutomatically: true, dailyConfig: { avoidEval: true, bundlePathOverride: new URL(ncVendor() + 'daily', location.href).href } });
    var stop = function () { left = true; co.leave()['catch'](function () { /* */ }).then(function () { co.destroy(); })['catch'](function () { /* */ }); };
    var dset = null, mic = function (on) {                              // المايك المتنقّي (r.mic) بدل اللي Daily كان هيفتحه لوحده
      var tr = on && r.mic && r.mic.getAudioTracks()[0];
      if (tr && !dset) dset = co.setInputDevicesAsync({ audioSource: tr })['catch'](function () { /* */ });
      (dset || Promise.resolve()).then(function () { try { co.setLocalAudio(!!on); } catch (e) { /* */ } }); };
    co.on('track-started', function (e) { if (!e || !e.participant || e.participant.local || !e.track || e.track.kind !== 'audio') return; var id = e.participant.user_id, x = ncSfuEl(id), ms = new MediaStream([e.track]); x.el.srcObject = ms; x.ms = ms; var pl = x.el.play(); if (pl && pl['catch']) pl['catch'](ncAudioBlocked); ncAnalyse(id, ms); });
    co.on('track-stopped', function (e) { if (e && e.participant && !e.participant.local && e.track && e.track.kind === 'audio') ncSfuGone(e.participant.user_id); });
    co.on('participant-left', function (e) { if (e && e.participant) ncSfuGone(e.participant.user_id); });
    co.on('left-meeting', function () { if (!left && NR === r && r.sfu && r.sfu.k === 'dy') { ncSend({ t: 'av', via: 'dy', on: 0 }); ncSfuFail(r, 'dy'); } });
    co.on('error', function () { if (!left && NR === r) { ncSend({ t: 'av', via: 'dy', on: 0 }); ncSfuFail(r, 'dy'); } });
    return ncWithin(co.join({ url: j.url, token: j.token, startVideoOff: true, startAudioOff: true }), 20000).then(function () {
      if (NR !== r) { stop(); return; } ncSfuOk(r, 'dy', stop, mic); var me = co.participants().local || {}; r.sfu.sid = me.session_id || '';
      ncSend({ t: 'av', via: 'dy', on: 1, sid: me.session_id || '' }); if (r.micOn) mic(true); ncPeopleUi();
    }, function (e) { try { stop(); } catch (e2) { /* */ } throw e; });
  })['catch'](function () { if (NR === r && r.via === 'dy') ncSfuFail(r, 'dy'); });
}
function ncVoMesh(ice, turn) {
  var r = NR; if (!r) return; r.via = 'mesh'; if (ice && ice.length) r.ice = ice; r.turn = !!turn;
  var q = r.sigq; r.sigq = [];
  Object.keys(r.peers).forEach(function (k) { if (k !== r.me.id) ncPcEnsure(k); });
  q.forEach(function (s) { ncSig(s[0], s[1]); });
  clearInterval(r.useT); if (r.turn) r.useT = setInterval(ncTurnUse, 30000);
  ncPeopleUi();
}
// بيانات TURN بتتحسب على اللي وصل المتصفح عبر الخادم الوسيط بس، وبتتبعت للخادم كل ٣٠ ث عشان حد الاستهلاك الشهري
function ncPairOf(st) {
  var pair = null, loc = {}, rem = {};
  st.forEach(function (s) { if (s.type === 'local-candidate') loc[s.id] = s; else if (s.type === 'remote-candidate') rem[s.id] = s; });
  st.forEach(function (s) { if (s.type === 'transport' && s.selectedCandidatePairId && st.get) pair = st.get(s.selectedCandidatePairId) || pair; });
  if (!pair) st.forEach(function (s) { if (s.type === 'candidate-pair' && s.state === 'succeeded' && (s.nominated || s.selected)) pair = s; });
  if (!pair) return null;
  return { pair: pair, local: loc[pair.localCandidateId] ? loc[pair.localCandidateId].candidateType : '', remote: rem[pair.remoteCandidateId] ? rem[pair.remoteCandidateId].candidateType : '' };
}
function ncTurnUse() {
  var r = NR; if (!r || r.via !== 'mesh') return; var ks = Object.keys(r.pcs), left = ks.length, tot = 0; if (!left) return;
  ks.forEach(function (k) {
    var o = r.pcs[k];
    o.pc.getStats().then(function (st) { var p = ncPairOf(st); if (!p) return; var b = p.pair.bytesReceived || 0; o.relay = p.local === 'relay'; if (o.relay) tot += Math.max(0, b - (o.rb || 0)); o.rb = b; })['catch'](function () { /* */ })
      .then(function () { if (--left === 0 && tot > 0) ncSend({ t: 'avuse', b: tot }); });
  });
}
// تشخيص (للاختبار ولتبويب الحاضرين): نوع الاتصال الفعلي مع كل زميل
function ncVoDiag() {
  var r = NR; if (!r) return Promise.resolve(null); var out = { via: r.via, turn: !!r.turn, relayOnly: ncRelayOnly(), dn: NC_DN, peers: {} };
  if (r.via === 'st' || r.via === 'dy') { out.sfu = r.sfu ? r.sfu.k : 'none'; out.remote = Object.keys(r.sfuEls || {}).length; out.net = ncVoNet(); return Promise.resolve(out); }
  if (r.via === 'lk') { out.lk = r.lk ? r.lk.state : 'none'; out.remote = r.lk ? r.lk.remoteParticipants.size : 0; out.pub = !!r.lkPub; return Promise.resolve(out); }
  return Promise.all(Object.keys(r.pcs).map(function (k) { var pc = r.pcs[k].pc; return pc.getStats().then(function (st) { var p = ncPairOf(st); out.peers[k] = { state: pc.connectionState, local: p ? p.local : '', remote: p ? p.remote : '', rx: p ? p.pair.bytesReceived || 0 : 0 }; }); })).then(function () { return out; });
}
function ncVoLabel() {
  var r = NR; if (!r || !r.via) return 'بنجهز الصوت…';
  if (NC_PROV[r.via]) return r.sfu && r.sfu.k === r.via ? 'الصوت عبر ' + NC_PROV[r.via] : 'بنوصل لخادم الصوت (' + NC_PROV[r.via] + ')…';
  return r.turn ? 'الصوت مباشر، ومعاه خادم وسيط للشبكات المقفولة' : 'الصوت مباشر بين الأجهزة';
}
// ---------- LiveKit
function ncLkStart(j) {
  var r = NR; r.via = 'lk'; r.sigq = []; Object.keys(r.pcs).forEach(ncPcClose); clearInterval(r.useT);
  ncScript(ncVendor() + 'livekit-client.umd.js', function () { return !!window.LivekitClient; }).then(function () {
    if (NR !== r) return; var L = window.LivekitClient, E = L.RoomEvent;
    var room = new L.Room({ adaptiveStream: false, dynacast: false, disconnectOnPageLeave: true }); r.lk = room; r.lkEls = r.lkEls || {};
    room.on(E.TrackSubscribed, function (track, pub, part) { if (track.kind !== 'audio') return; var el = track.attach(); el.style.display = 'none'; document.body.appendChild(el); (r.lkEls[part.identity] = r.lkEls[part.identity] || []).push(el); ncAnalyse(part.identity, new MediaStream([track.mediaStreamTrack])); });
    room.on(E.TrackUnsubscribed, function (track, pub, part) { track.detach().forEach(function (el) { el.remove(); }); ncLkGone(part.identity); });
    room.on(E.ParticipantDisconnected, function (part) { ncLkGone(part.identity); });
    room.on(E.LocalTrackUnpublished, function () { r.lkPub = null; });
    room.on(E.AudioPlaybackStatusChanged, function () { if (!room.canPlaybackAudio) ncAudioBlocked(); });
    room.on(E.Reconnecting, function () { ncPeopleUi(); });
    room.on(E.Reconnected, function () { ncPeopleUi(); });
    room.on(E.Disconnected, function () {
      if (r.lk !== room) return; r.lk = null; r.lkPub = null; Object.keys(r.lkEls).forEach(ncLkGone); ncSend({ t: 'av', via: 'lk', on: 0 });
      if (NR === r && r.alive) { ncToast('الصوت فصل — بنرجّعه', ''); setTimeout(function () { if (NR === r && !r.lk) ncVoInit(); }, 2500); }
    });
    return room.connect(j.url, j.token).then(function () {
      if (NR !== r) { room.disconnect(); return; } ncSfuOk(r, 'lk', function () { var lk = r.lk; r.lk = null; r.lkPub = null; if (lk) try { lk.disconnect(); } catch (e) { /* */ } }, ncLkMic); ncSend({ t: 'av', via: 'lk', on: 1 }); if (r.micOn) ncLkMic(true); if (!room.canPlaybackAudio) ncAudioBlocked(); ncPeopleUi();
    });
  })['catch'](function () {
    if (NR !== r) return; r.lk = null; ncSfuFail(r, 'lk');
  });
}
function ncLkGone(id) { var r = NR; if (!r || !r.lkEls) return; (r.lkEls[id] || []).forEach(function (el) { try { el.remove(); } catch (e) { /* */ } }); delete r.lkEls[id]; if (r.an[id]) { try { r.an[id].src.disconnect(); } catch (e) { /* */ } delete r.an[id]; } }
function ncLkMic(on) {
  var r = NR, room = r && r.lk; if (!room || room.state !== 'connected') return; var tr = r.mic && r.mic.getAudioTracks()[0];
  if (on && tr) {
    if (r.lkPub) { r.lkPub.unmute(); return; } if (r.lkPubbing) return; r.lkPubbing = 1;
    room.localParticipant.publishTrack(tr, { source: window.LivekitClient.Track.Source.Microphone, name: 'mic', dtx: true }).then(function (p) { r.lkPubbing = 0; r.lkPub = p; if (!r.micOn) p.mute(); },
      function () { r.lkPubbing = 0; ncToast('خادم الصوت لسه ماسمحلكش بالكلام — جرّب تاني بعد ثواني', 'err'); });
  } else if (r.lkPub) r.lkPub.mute();
}
function ncVoStop(r) { clearInterval(r.useT); if (r.sfu) ncSfuStop(r); if (r.lk) { var lk = r.lk; r.lk = null; try { lk.disconnect(); } catch (e) { /* */ } } if (r.lkEls) Object.keys(r.lkEls).forEach(function (k) { (r.lkEls[k] || []).forEach(function (el) { try { el.remove(); } catch (e) { /* */ } }); }); }
window.ncVoDiag = ncVoDiag; window.ncDn = ncDn;                                           // للـ console وللاختبار: نوع الاتصال الفعلي (relay = عدّى من TURN)
