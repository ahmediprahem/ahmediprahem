// ================= 2.62 Nutrition Coffee — طبقة الصوت: LiveKit Cloud أو WebRTC مباشر بـ TURN
// الخادم (nc_do.mjs ‏/av) بيختار طريقة واحدة للغرفة كلها:
//   - «lk»: لو LiveKit مضبوط على الخادم والحصة الشهرية لسه فيها (LiveKit بيوصّل الصوت، وإحنا بنرسم الطاولة والأزرار).
//   - «mesh»: اتصال مباشر بين المتصفحات، ومعاه بيانات TURN قصيرة العمر من Cloudflare Realtime لو مضبوطة (للشبكات المقفولة).
// الحلقات الصوتية نفس الحلقات في الحالتين (AnalyserNode على المسار نفسه). المكتبة بتتحمّل بس لما الغرفة تكون على LiveKit.
// اختبار إجبار TURN: localStorage «nc.relay» = 1 أو ?ncrelay=1 ← iceTransportPolicy: relay (لو الصوت اشتغل كده يبقى TURN شغال فعلاً).
function ncRelayOnly() { try { return localStorage.getItem('nc.relay') === '1' || /[?&#]ncrelay=1/.test(location.href); } catch (e) { return false; } }
function ncVoInit() {
  var r = NR; if (!r || !r.me) return; r.via = '';
  ncApi('GET', '/room/' + r.id + '/av?pid=' + r.me.id + (r.key ? '&k=' + r.key : '')).then(function (j) {
    if (NR !== r) return; if (j.via === 'lk' && j.url && j.token) return ncLkStart(j); ncVoMesh(j.ice, j.turn);
  }, function () { if (NR === r) ncVoMesh(null, false); });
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
  var r = NR; if (!r) return Promise.resolve(null); var out = { via: r.via, turn: !!r.turn, relayOnly: ncRelayOnly(), peers: {} };
  if (r.via === 'lk') { out.lk = r.lk ? r.lk.state : 'none'; out.remote = r.lk ? r.lk.remoteParticipants.size : 0; out.pub = !!r.lkPub; return Promise.resolve(out); }
  return Promise.all(Object.keys(r.pcs).map(function (k) { var pc = r.pcs[k].pc; return pc.getStats().then(function (st) { var p = ncPairOf(st); out.peers[k] = { state: pc.connectionState, local: p ? p.local : '', remote: p ? p.remote : '', rx: p ? p.pair.bytesReceived || 0 : 0 }; }); })).then(function () { return out; });
}
function ncVoLabel() {
  var r = NR; if (!r || !r.via) return 'بنجهز الصوت…';
  if (r.via === 'lk') return r.lk && r.lk.state === 'connected' ? 'الصوت عبر LiveKit' : 'بنوصل لخادم الصوت…';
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
      if (NR !== r) { room.disconnect(); return; } ncSend({ t: 'av', via: 'lk', on: 1 }); if (r.micOn) ncLkMic(true); if (!room.canPlaybackAudio) ncAudioBlocked(); ncPeopleUi();
    });
  })['catch'](function () {
    if (NR !== r) return; r.lk = null; ncToast('مش قادرين نوصل لخادم الصوت. هنحاول تاني.', 'err'); setTimeout(function () { if (NR === r && !r.lk) ncVoInit(); }, 6000);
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
function ncVoStop(r) { clearInterval(r.useT); if (r.lk) { var lk = r.lk; r.lk = null; try { lk.disconnect(); } catch (e) { /* */ } } if (r.lkEls) Object.keys(r.lkEls).forEach(function (k) { (r.lkEls[k] || []).forEach(function (el) { try { el.remove(); } catch (e) { /* */ } }); }); }
window.ncVoDiag = ncVoDiag;                                           // للـ console وللاختبار: نوع الاتصال الفعلي (relay = عدّى من TURN)
