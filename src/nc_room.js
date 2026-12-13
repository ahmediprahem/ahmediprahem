// ================= 2.61 Nutrition Coffee — الغرفة: الاتصال اللحظي والحضور والصوت والمحادثة والتبديل بين الكتاب والسبورة والخلاصة
// الصوت (2.62، src/nc_voice.js): LiveKit Cloud لو مضبوط على الخادم، وإلا WebRTC مباشر (Mesh، حتى ٨ متحدثين) بإشارات عبر WebSocket الغرفة ومعه TURN من Cloudflare لو مضبوط.
// التصور الصوتي محلي: AnalyserNode على كل صوت (المحلي والبعيد) — لا يمر أي صوت عبر الخادم.
var NR = null;                                                         // حالة الغرفة الحالية
var NC_ICE = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
function ncRoomOpen(id, key) {
  ncRoomLeave(1); clearInterval(NCX.poll); NCX.view = 'room'; NCX.root.className = 'inroom';
  NR = { id: id, key: key, ws: null, me: null, room: null, peers: {}, state: {}, els: {}, hls: {}, chat: [], notes: [], consent: [], seq: 0, tries: 0, alive: 1, side: innerWidth > 1100 ? 'chat' : '', unread: 0,
    pcs: {}, via: '', ice: NC_ICE, turn: false, sigq: [], lk: null, mic: null, micOn: false, hand: false, an: {}, lvl: {}, talkT: 0, raf: 0, mode: '', page: 1, follow: true, joinedAt: Date.now(), q: [] };
  NCX.root.innerHTML = '<div class="nroom"><div class="nlobby" style="grid-column:1/-1;grid-row:1/-1"><div><div class="ring"></div><h2 style="font-family:var(--nc-head)">بندخلك الغرفة…</h2><p style="opacity:.7;margin-top:6px">بنجهز الصوت والكتاب والسبورة</p></div></div></div><div class="ntoasts" aria-live="polite"></div>';
  ncConnect();
}
function ncRoomLeave(silent) {
  if (!NR) return; var r = NR; NR = null; r.alive = 0; cancelAnimationFrame(r.raf);
  if (typeof ncVoStop === 'function') ncVoStop(r); try { if (r.ws) r.ws.close(1000); } catch (e) { /* */ } Object.keys(r.pcs).forEach(function (k) { try { r.pcs[k].pc.close(); } catch (e) { /* */ } });
  if (r.mic) r.mic.getTracks().forEach(function (t) { t.stop(); }); if (r.micRaw) r.micRaw.getTracks().forEach(function (t) { t.stop(); }); if (r.dnStop) r.dnStop(); if (r.ac) try { r.ac.close(); } catch (e) { /* */ } if (r.sr) try { r.sr.abort(); } catch (e) { /* */ }
  if (typeof ncBookDestroy === 'function') ncBookDestroy(); if (typeof ncBoardDestroy === 'function') ncBoardDestroy();
  if (r._closed) ncLS('last',null); else if (r.room) ncLS('last', { id: r.id, key: r.key, title: r.room.title, host: r.room.host, at: Date.now(), mode: r.mode, page: r.page, pages: r.pages || 0 });
}
function ncWsUrl() { var b = ncBase() || location.origin; return b.replace(/^http/, 'ws') + '/api/nc/room/' + NR.id + '/ws' + (NR.key ? '?k=' + NR.key : ''); }
function ncConnect() {
  if (!NR || !NR.alive) return; var r = NR;
  ncApi('GET', '/room/' + r.id + '/info' + (r.key ? '?k=' + r.key : '')).then(function () {
    if (NR !== r) return; var ws = new WebSocket(ncWsUrl()); r.ws = ws; r.connAt = Date.now();
    ws.onmessage = function (e) { var x; try { x = JSON.parse(e.data); } catch (er) { return; } if (NR === r) ncOn(x); };
    ws.onopen = function () { r.tries = 0; ncConnUi(); clearInterval(r.ping); r.ping = setInterval(function () { ncSend({ t: 'ping', ts: Date.now() }); if (Date.now() - (r.pong || r.connAt) > 25000) { try { ws.close(); } catch (e) { /* */ } } }, 10000); };
    ws.onclose = function (e) { clearInterval(r.ping); if (NR !== r || !r.alive) return; if (e.code === 4000) return ncEnded(); if (e.code === 4003 && NCX.guest) return ncGuestBye('closed'); r.tries++; ncConnUi(); setTimeout(ncConnect, Math.min(15000, 600 * Math.pow(1.8, r.tries))); };
  }, function (e) {
    if (NR !== r) return; if (e.code === 'net' || e.status >= 500) { r.tries++; ncConnUi(); return setTimeout(ncConnect, Math.min(15000, 800 * Math.pow(1.8, r.tries))); }
    NCX.root.querySelector('.nroom').innerHTML = '<div class="nlobby" style="grid-column:1/-1;grid-row:1/-1"><div style="max-width:420px"><svg viewBox="0 0 110 90" style="width:140px;margin:0 auto 12px;display:block">' + ncArt('off').replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg><h2 style="font-family:var(--nc-head)">' + ncEsc(e.code === 'invite' ? 'الغرفة دي بدعوة' : e.code === 'gone' ? 'الغرفة مش موجودة' : e.code === 'access' || e.status === 401 ? 'سجّل دخولك الأول' : e.code === 'ended' ? 'الجلسة خلصت' : 'مش قادرين ندخلك') + '</h2><p style="opacity:.75;margin:8px 0 18px">' + ncEsc(e.message) + '</p><button type="button" class="nb" style="background:#fff !important;color:#172D43 !important" data-nc="home">' + (NCX.guest ? 'تمام' : 'رجوع للصالون') + '</button></div></div>';
  });
}
function ncSend(o) { if (NR && NR.ws && NR.ws.readyState === 1) { NR.ws.send(JSON.stringify(o)); return true; } if (NR && o.t !== 'ping' && o.t !== 'cur' && o.t !== 'talk' && o.t !== 'sel') NR.q.push(o); return false; }
function ncConnUi() {
  var c = NCX.root && NCX.root.querySelector('.nconn'); if (!c || !NR) return; var ok = NR.ws && NR.ws.readyState === 1, rtt = NR.rtt || 0;
  c.className = 'nconn' + (ok ? rtt > 400 ? ' bad' : '' : NR.tries > 3 ? ' off' : ' bad'); c.innerHTML = '<i></i><span>' + (ok ? rtt > 400 ? 'اتصال بطيء' : 'متصل' : NR.tries > 3 ? 'مفيش اتصال — بنحاول' : 'بنعيد الاتصال…') + '</span>';
  c.title = ok ? 'زمن الاستجابة ' + rtt + ' م.ث' : 'الكتاب والسبورة محفوظين، وهيتزامنوا أول ما الاتصال يرجع';
}
function ncOn(x) {
  var r = NR;
  switch (x.t) {
    case 'init': {
      var first = !r.me, prevId = r.me ? r.me.id : ''; r.me = x.me; r.room = x.room; r.state = x.state || {}; r.seq = x.seq; r.consent = x.consent || []; r.chat = x.chat || []; r.notes = x.notes || [];
      var old = r.peers; r.peers = {}; x.peers.forEach(function (p) { r.peers[p.id] = p; }); r.peers[r.me.id] = r.me;
      r.els = {}; x.els.forEach(function (e) { r.els[e.id] = e; }); r.hls = {}; x.hls.forEach(function (h) { r.hls[h.id] = h; });
      Object.keys(r.pcs).forEach(function (k) { if (!r.peers[k]) ncPcClose(k); }); Object.keys(old).forEach(function (k) { if (!r.peers[k] && r.pcs[k]) ncPcClose(k); });
      var c = ncLS('comms') || {}; if (first) { c[r.room.comm] = (c[r.room.comm] || 0) + 1; ncLS('comms', c); }
      if (first) ncRoomRender(); else { ncPeopleUi(); ncSideUi(); if (typeof ncBoardSync === 'function') ncBoardSync(); if (typeof ncBookHls === 'function') ncBookHls(); }
      ncSetMode(r.state.mode || (r.room.hasBook || r.room.type === 'book' || r.room.type === 'journal' ? 'book' : 'board'), 1); ncConnUi(); if (!first && r.micOn) ncSend({ t: 'pres', mic: true, hand: r.hand, mode: r.mode, page: r.page }); else ncSend({ t: 'pres', mic: false, hand: false, mode: r.mode, page: r.page });
      if (!first && r.via && r.via !== 'mesh' && prevId !== r.me.id) { if (r.sfu) ncSfuStop(r); var lk0 = r.lk; r.lk = null; r.lkPub = null; if (lk0) try { lk0.disconnect(); } catch (e) { /* */ } r.via = ''; }      // هوية LiveKit = رقم الحاضر، واتغير مع إعادة الاتصال
      if (first || !r.via) ncVoInit(); else if (r.via === 'mesh') Object.keys(r.peers).forEach(function (k) { if (k !== r.me.id) ncPcEnsure(k); }); else if (r.sfu) ncSend({ t: 'av', via: r.sfu.k, on: 1, sid: r.sfu.k === 'dy' && r.sfu.sid ? r.sfu.sid : '' }); while (r.q.length) ncSend(r.q.shift());
      if (!first) ncToast('رجع الاتصال وكل حاجة اتزامنت', 'ok'); return;
    }
    case 'pong': r.pong = Date.now(); r.rtt = Date.now() - x.ts; return ncConnUi();
    case 'join': r.peers[x.peer.id] = x.peer; ncPeopleUi(x.peer.id); ncPcEnsure(x.peer.id); ncChime(1); return;
    case 'leave': { var p = r.peers[x.id]; if (!p) return; ncPcClose(x.id); var s = NCX.root.querySelector('.nseat[data-id="' + x.id + '"]'); if (s) { s.classList.add('bye'); setTimeout(function () { delete r.peers[x.id]; ncPeopleUi(); }, 380); } else { delete r.peers[x.id]; ncPeopleUi(); } if (typeof ncCursorGone === 'function') ncCursorGone(x.id); return; }
    case 'pres': { var q = r.peers[x.id]; if (!q) return; var raised = !q.hand && x.hand; q.mic = x.mic; q.hand = x.hand; q.mode = x.mode; q.page = x.page; if ('canSpeak' in x) q.canSpeak = x.canSpeak; ncPeopleUi(); if (raised && r.me.host && x.id !== r.me.id) ncToast(q.name + ' رفع إيده', '', ['اسمح له يتكلم', function () { ncSend({ t: 'grant', id: x.id, speak: true }); }]); if (typeof ncBookPeers === 'function') ncBookPeers(); return; }
    case 'avmove': if (r.via !== x.via || !r.sfu) { if (r.sfu) ncSfuStop(r); if (r.lk) { var lkm = r.lk; r.lk = null; try { lkm.disconnect(); } catch (e) { /* */ } } ncToast('بننقل صوت الطاولة لخادم تاني…', ''); setTimeout(ncVoInit, 300 + Math.random() * 1200); } return;
    case 'grant': r.me.canSpeak = x.speak; if (!x.speak && r.micOn) ncMic(false); r.hand = false; ncDockUi(); return ncToast(x.speak ? 'المضيف سمح لك تتكلم — افتح المايك' : 'المضيف قفل مايكك', x.speak ? 'ok' : '');
    case 'talk': r.lvl[x.id] = x.v; return;
    case 'sig': return ncSig(x.from, x.d);
    case 'react': return ncFly(x.e, x.id);
    case 'chat': r.chat.push(x.c); if (r.chat.length > 300) r.chat.shift(); if (r.side !== 'chat' && x.c.by !== r.me.id) { r.unread++; ncTabsUi(); ncDockOn(); } ncChatAdd(x.c); if (x.c.ai && x.c.by === r.me.id && typeof ncAiDone === 'function') ncAiDone(x.c); return;
    case 'el': if (typeof ncBoardOps === 'function') ncBoardOps(x.ops, x.from); else x.ops.forEach(function (o) { if (o.op === 'del') delete r.els[o.id]; else r.els[o.id] = o.v; }); return;
    case 'hl': if (x.op === 'del') delete r.hls[x.id]; else r.hls[x.v.id] = x.v; if (typeof ncBookHls === 'function') ncBookHls(x.op === 'put' ? x.v : null); if (NCX.root.querySelector('.nsheet')) ncSheetUi(); return;
    case 'st': { var prev = r.state; r.state = x.state; if (x.state.mode !== prev.mode) ncSetMode(x.state.mode); if (typeof ncBookFollow === 'function' && x.state.page !== prev.page) ncBookFollow(); if (typeof ncBoardFollow === 'function') ncBoardFollow(); ncTopUi(); return; }
    case 'cur': case 'sel': if (typeof ncCursor === 'function') ncCursor(x); return;
    case 'book': r.room.hasBook = 1; r.room.book = x.name; r.room.bookAt = x.at; if (typeof ncBookReload === 'function') ncBookReload(); return ncToast('اترفع كتاب «' + x.name + '»', 'ok');
    case 'consent': r.consent = x.ids; if (typeof ncSrUpdate === 'function') ncSrUpdate(); return ncSideUi();
    case 'note': if (x.op === 'del') r.notes = r.notes.filter(function (n) { return n.id !== x.id; }); else { r.notes = r.notes.filter(function (n) { return n.id !== x.v.id; }); r.notes.push(x.v); } if (r.side === 'notes') ncSideUi(); return;
    case 'err': return ncToast(x.error, 'err');
    case 'ended': return ncEnded();
  }
}
function ncEnded() { if (!NR) return; ncToast('المضيف أنهى الجلسة', ''); var r = NR; ncRoomLeave(1); NCX.root.querySelector('.nroom').innerHTML = '<div class="nlobby" style="grid-column:1/-1;grid-row:1/-1"><div><h2 style="font-family:var(--nc-head)">الجلسة خلصت ☕</h2><p style="opacity:.75;margin:8px 0 18px">التظليلات والملاحظات اتحفظت، وتقدر ترجعلها لو المضيف فتح الغرفة تاني.</p><button type="button" class="nb" style="background:#fff !important;color:#172D43 !important" data-nc="home">' + (NCX.guest ? 'تمام' : 'رجوع للصالون') + '</button></div></div>'; return r; }
// ---------- البناء
function ncRoomRender() {
  var r = NR, R = r.room;
  NCX.root.querySelector('.nroom').outerHTML = '<div class="nroom"><div class="nrtop" role="toolbar" aria-label="شريط الغرفة"><button type="button" class="nic nback" data-nc="leaveAsk" aria-label="رجوع (خروج من الطاولة)">' + nci('back') + '</button><div class="nttl"><small class="mo">Nutrition Coffee ☕</small><h1 title="' + ncEsc(R.title) + '">' + ncEsc(R.title) + '</h1></div><span class="nlive"><i></i><b class="mo">مباشر</b><span id="nctimer" dir="ltr">٠٠:٠٠</span></span><span class="nconn"><i></i><span>متصل</span></span><div class="sp"></div>'
    + '<div class="nmodes" role="tablist" aria-label="أداة العرض"><span class="ind"></span>' + [['book', 'book', 'الكتاب'], ['board', 'board', 'السبورة'], ['content', 'sheet', 'الخلاصة']].map(function (m) { return '<button type="button" role="tab" data-nc="mode" data-v="' + m[0] + '">' + nci(m[1]) + '<span>' + m[2] + '</span><i class="pin" hidden title="العرض الحالي للكل"></i></button>'; }).join('') + '</div><div class="sp"></div>'
    + '<button type="button" class="nic" data-nc="follow" id="ncfollow" title="اتبع المقدّم">' + nci('follow') + '</button><button type="button" class="nic" data-nc="invite" title="ادعُ حد (أخصائيين أو ضيوف)">' + nci('link') + '</button><button type="button" class="nic" data-nc="keys" title="اختصارات الكيبورد (?)">' + nci('keys') + '</button><button type="button" class="nic" data-nc="side" data-v="chat" title="اللوحة الجانبية">' + nci('side') + '</button>' + ncMHead() + '</div>'
    + '<div role="main" class="nstage" id="ncstage"><div class="nspeaking off" id="ncspk" aria-live="polite"></div><section class="nview" data-m="book" id="ncvbook"></section><section class="nview" data-m="board" id="ncvboard"></section><section class="nview" data-m="content" id="ncvcontent"></section><div class="nmobppl" id="ncmob"></div>'
    + '<div class="ndock"><div class="in"><div class="npeople" id="ncppl" aria-label="الحاضرين"></div><span class="div"></span><button type="button" class="nmic" id="ncmic" data-nc="mic" aria-pressed="false"></button><button type="button" class="nic" id="nchand" data-nc="hand" title="ارفع إيدك (Shift+H)">' + nci('hand') + '<span class="lb">ارفع إيدك</span></button><button type="button" class="nic" data-nc="reacts" title="تفاعل">' + nci('smile') + '</button>'
    + (R.perms.ai ? '<button type="button" class="nic ai" data-nc="side" data-v="ai" title="Nutrition AI">' + nci('spark') + '</button>' : '') + '<button type="button" class="nic" id="ncchatb" data-nc="side" data-v="chat" title="المحادثة (/)">' + nci('chat') + '<span class="lb">الشات</span><span class="dot" hidden></span></button><button type="button" class="nic mo" id="ncbdb" data-nc="boardTg" title="السبورة">' + nci('board') + '<span class="lb">السبورة</span></button><button type="button" class="nic mo" id="ncnotesb" data-nc="side" data-v="notes" title="الملاحظات المشتركة">' + nci('notes') + '<span class="lb">الملاحظات</span></button><span class="div"></span><button type="button" class="leave" data-nc="leave">' + nci('door') + '<span> خروج</span></button></div></div></div>'
    + '<div role="complementary" class="nside' + (r.side ? '' : ' shut') + '" id="ncside" aria-label="اللوحة الجانبية"><div class="nstabs" role="tablist"></div><div class="nsbody" id="ncsb"></div><div class="nsfoot" id="ncsf"></div></div></div>';
  ncPeopleUi(); ncDockUi(); ncSideUi(); ncTopUi(); ncStageDrop(); ncTick(); ncVoiceLoop();
  if (r.me.host && !R.hasBook && (R.type === 'book' || R.type === 'journal')) ncToast('ارفع الكتاب: اسحب ملف PDF على الغرفة أو من تبويب الكتاب', '');
}
function ncTick() { var t = NCX.root.querySelector('#nctimer'); if (!t || !NR) return; var s = Math.floor((Date.now() - NR.joinedAt) / 1000); t.textContent = ncAr(('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2)); setTimeout(ncTick, 1000); }
function ncSetMode(m, quiet) {
  var r = NR; if (!r || !NCX.root.querySelector('#ncstage')) return; if (innerWidth <= 720 && r.mode === '' && !quiet) NCX.root.querySelector('#ncstage').classList.remove('voice');
  r.mode = m; [].forEach.call(NCX.root.querySelectorAll('.nview'), function (v) { v.classList.toggle('off', v.getAttribute('data-m') !== m); });
  if (m === 'book' && typeof ncBookMount === 'function') ncBookMount(NCX.root.querySelector('#ncvbook'));
  if (m === 'board' && typeof ncBoardMount === 'function') ncBoardMount(NCX.root.querySelector('#ncvboard'));
  if (m === 'content') { NCX.root.querySelector('#ncvcontent').innerHTML = '<div class="nsheet" id="ncsheet"></div>'; ncSheetUi(); }
  ncTopUi(); ncSend({ t: 'pres', mic: r.micOn, hand: r.hand, mode: m, page: r.page });
}
function ncTopUi() {
  var r = NR, w = NCX.root.querySelector('.nmodes'); if (!w || !r) return; var on = null; ncDockOn();
  [].forEach.call(w.querySelectorAll('button'), function (b) { var v = b.getAttribute('data-v'), is = v === r.mode; b.classList.toggle('on', is); b.setAttribute('aria-selected', is); b.querySelector('.pin').hidden = v !== r.state.mode || is; if (is) on = b; });
  var ind = w.querySelector('.ind'); if (on) { ind.style.width = on.offsetWidth + 'px'; ind.style.left = on.offsetLeft + 'px'; }
  var f = NCX.root.querySelector('#ncfollow'); if (f) { var pr = r.state.presenter && r.peers[r.state.presenter]; f.classList.toggle('on', !!(r.follow && (r.state.follow || pr))); f.title = r.me.host ? (r.state.follow ? 'وقّف «اتبعني»' : 'خلّي الكل يتبعني (الصفحة والسبورة)') : r.follow ? 'بتتبع العرض — دوس للتصفح الحر' : 'رجوع لمتابعة العرض'; }
}
// ---------- الحاضرين والتصور الصوتي
function ncPeopleUi(newId) {
  var r = NR, el = NCX.root.querySelector('#ncppl'); if (!el || !r) return; var P = Object.keys(r.peers).map(function (k) { return r.peers[k]; }).sort(function (a, b) { return (b.mic - a.mic) || (b.hand - a.hand) || (a.at - b.at); });
  el.innerHTML = P.map(function (p) { return '<div class="nseat" data-id="' + p.id + '"' + (p.id === newId ? '' : ' style="animation:none"') + ' tabindex="0">' + ncAv(p.name, p.color) + '<canvas width="96" height="96"></canvas><span class="bdg">' + (p.mic ? nci('mic') : nci('micoff')) + '</span>' + (p.hand ? '<span class="hand" aria-label="رافع إيده">✋</span>' : '') + '<span class="tip">' + ncEsc(p.name) + (p.id === r.me.id ? ' (انت)' : '') + (p.host ? ' • المضيف' : '') + (p.mode === 'book' && p.page ? ' • ص ' + ncAr(p.page) : '') + '</span></div>'; }).join('');
  ncMSeatsUi();
  var m = NCX.root.querySelector('#ncmob'); if (m) m.innerHTML = P.map(function (p) { return '<div class="p" data-id="' + p.id + '"><div class="ring">' + ncAv(p.name, p.color) + '<canvas width="168" height="168"></canvas></div><b>' + ncEsc(p.name) + '</b><small style="opacity:.6">' + (p.host ? 'المضيف' : p.mic ? 'بيتكلم' : p.hand ? '✋ رافع إيده' : 'بيسمع') + '</small></div>'; }).join('') + '<p style="width:100%;text-align:center;opacity:.6;font-size:12px">الصوت أولاً • دوس «الكتاب» أو «السبورة» فوق تفتح الأداة</p>';
  if (r.side === 'people') ncSideUi();
}
// 2.68 رأس الغرفة على الموبايل (زي فيديو المرجع): وسوم الغرفة + أزرار صغيرة واضحة + صف الحاضرين
function ncMHead() {
  var R = NR.room, tg = [], cm = NC_COMM[R.comm], ty = NC_TYPES[R.type];
  if (ty) tg.push('<span>' + nci(R.type === 'book' ? 'book' : R.type === 'journal' ? 'q' : R.type === 'case' ? 'notes' : 'cup') + ncEsc(ty[0]) + '</span>');
  if (cm && (!ty || cm[0] !== ty[0])) tg.push('<span><i style="background:' + cm[1] + '"></i>' + ncEsc(cm[0]) + '</span>'); if (NC_AUD[R.aud]) tg.push('<span>' + ncEsc(NC_AUD[R.aud]) + '</span>'); if (R.priv === 'invite') tg.push('<span>' + nci('lock') + 'بدعوة</span>');
  return '<div class="nmtags mo">' + tg.join('') + '</div><div class="nmacts mo"><button type="button" data-nc="invite">' + nci('link') + 'ادعُ</button><button type="button" data-nc="follow" id="ncfollowm">' + nci('follow') + 'اتبع العرض</button><button type="button" data-nc="mode" data-v="content" id="ncsumm">' + nci('sheet') + 'الخلاصة</button><button type="button" data-nc="side" data-v="people">' + nci('users') + 'الحاضرين</button></div><div class="nmseats mo" id="ncmseats" aria-label="الحاضرين"></div>';
}
function ncFirst(n) { return String(n || '').replace(/^\s*(د|dr|Dr|DR)\.?\s+/, '').split(/\s+/)[0] || n; }
function ncMSeatsUi() {                                                // المتكلم الأول، بعده اللي رافع إيده، بعدهم الباقي
  var r = NR, el = NCX.root && NCX.root.querySelector('#ncmseats'); if (!el || !r) return; var P = Object.keys(r.peers).map(function (k) { return r.peers[k]; });
  P.sort(function (a, b) { return ((b.id === r.spkId) - (a.id === r.spkId)) || (b.hand - a.hand) || (b.mic - a.mic) || ((b.id === r.me.id) - (a.id === r.me.id)) || (a.at - b.at); });
  el.innerHTML = P.map(function (p) { var pg = p.mode === 'book' && p.page; return '<button type="button" class="nms' + (p.id === r._glow ? ' spk' : '') + (p.hand ? ' hnd' : '') + '" data-id="' + p.id + '" data-nc="side" data-v="people" style="--pc:' + ncEsc(p.color) + '" aria-label="' + ncEsc(p.name + (p.mic ? '، المايك مفتوح' : '، المايك مقفول') + (p.hand ? '، رافع إيده' : '') + (pg ? '، صفحة ' + p.page : '')) + '"><span class="rg">' + ncAv(p.name, p.color) + '<canvas width="128" height="128"></canvas>' + (pg ? '<em>ص ' + ncAr(p.page) + '</em>' : '') + '<span class="mc' + (p.mic ? ' on' : '') + '">' + nci(p.mic ? 'mic' : 'micoff') + '</span>' + (p.hand ? '<span class="hd">✋</span>' : '') + '</span><b>' + ncEsc(p.id === r.me.id ? 'انت' : ncFirst(p.name)) + '</b></button>'; }).join('');
}
function ncDockOn() {                                                  // الزرار النشط في الشريط السفلي يتملي أخضر
  var r = NR; if (!r || !NCX.root) return; var q = function (s) { return NCX.root.querySelector(s); }, set = function (e, on) { if (e) { e.classList.toggle('on', !!on); e.setAttribute('aria-pressed', !!on); } };
  set(q('#ncchatb'), r.side === 'chat'); set(q('#ncnotesb'), r.side === 'notes'); set(q('#ncbdb'), r.mode === 'board'); set(q('#ncsumm'), r.mode === 'content');
  var d = q('#ncchatb .dot'); if (d) d.hidden = !(r.unread && r.side !== 'chat');
  var f = q('#ncfollowm'); if (f) { var pr = r.state.presenter && r.peers[r.state.presenter]; f.classList.toggle('on', !!(r.follow && (r.state.follow || pr))); f.lastChild.textContent = r.me.host ? (r.state.follow ? 'الكل بيتبعك' : 'خلّيهم يتبعوك') : 'اتبع العرض'; }
}
function ncVoiceLoop() {                                               // حلقة واحدة ترسم كل الحلقات الصوتية (≈30 إطار/ث) وتحدّث «بيتكلم الآن»
  var r = NR; if (!r || !r.alive) return; var t = performance.now();
  if (!r._lt || t - r._lt > 33) { r._lt = t; var best = null, bv = 0.06;
    Object.keys(r.peers).forEach(function (id) { var v = ncLevel(id); r.lvl[id] = (r.lvl[id] || 0) * 0.6 + v * 0.4; var L = r.lvl[id]; if (L > bv && r.peers[id].mic) { bv = L; best = id; }
      [].forEach.call(NCX.root.querySelectorAll('[data-id="' + id + '"] canvas'), function (c) { ncRing(c, L, r.peers[id].color, r.peers[id].mic); }); });
    if (r.micOn) { var lv = NCX.root.querySelectorAll('#ncmic .lvl i'), me = r.lvl[r.me.id] || 0; [].forEach.call(lv, function (b, i) { b.style.height = Math.max(18, Math.min(100, me * 260 * [0.6, 1, 0.8, 0.5][i] + 18)) + '%'; }); }
    var sp = NCX.root.querySelector('#ncspk'); if (sp) { if (best) { if (sp._id !== best) { sp._id = best; var p = r.peers[best]; sp.innerHTML = ncAv(p.name, p.color) + '<b>' + ncEsc(p.name) + '</b><span class="wv">' + '<i></i><i></i><i></i><i></i><i></i>' + '</span>'; } [].forEach.call(sp.querySelectorAll('.wv i'), function (b, i) { b.style.height = Math.max(3, Math.min(16, bv * 120 * (0.5 + Math.abs(Math.sin(t / 140 + i))))) + 'px'; }); sp.classList.remove('off'); r._quiet = t; } else if (t - (r._quiet || 0) > 900) { sp.classList.add('off'); sp._id = ''; } }
    var gl = best || (t - (r._quiet || 0) > 900 ? '' : r._glow || ''); if (gl !== (r._glow || '')) { r._glow = gl; [].forEach.call(NCX.root.querySelectorAll('#ncmseats .nms'), function (e) { e.classList.toggle('spk', e.getAttribute('data-id') === gl); }); }
    if (best && best !== r.spkId && t - (r._spkT || 0) > 1500) { r.spkId = best; r._spkT = t; ncMSeatsUi(); }
    if (r.micOn && r.me && t - r.talkT > 250) { r.talkT = t; var mv = r.lvl[r.me.id] || 0; if (mv > 0.04 || r._lastSent > 0.04) ncSend({ t: 'talk', v: Math.round(mv * 100) / 100 }); r._lastSent = mv; }
  }
  r.raf = requestAnimationFrame(ncVoiceLoop);
}
function ncLevel(id) { var r = NR, a = r.an[id]; if (!a) return id === r.me.id ? 0 : (r.lvl[id] || 0) * 0.92; var d = a.buf; a.node.getFloatTimeDomainData(d); var s = 0; for (var i = 0; i < d.length; i += 4) s += d[i] * d[i]; return Math.min(1, Math.sqrt(s / (d.length / 4)) * 3.2); }
function ncRing(c, v, col, mic) {                                      // حلقة شعاعية حول الصورة الرمزية (مستوحاة من AgentAudioVisualizerRadial) + هالة للمتحدث
  var x = c.getContext('2d'), W = c.width, cx = W / 2, R0 = W * 0.36, n = 28, t = performance.now() / 1000; x.clearRect(0, 0, W, W); if (!mic) return;
  if (v > 0.05) { var g = x.createRadialGradient(cx, cx, R0 * 0.8, cx, cx, W / 2); g.addColorStop(0, 'rgba(87,201,179,' + Math.min(0.55, v * 1.6) + ')'); g.addColorStop(1, 'rgba(87,201,179,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cx, W / 2, 0, 7); x.fill(); }
  x.strokeStyle = v > 0.05 ? '#57C9B3' : 'rgba(255,255,255,.28)'; x.lineCap = 'round'; x.lineWidth = W / 34;
  for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, h = W * 0.03 + W * 0.11 * Math.min(1, v * 2.4) * (0.45 + 0.55 * Math.abs(Math.sin(t * 6 + i * 1.7))); x.beginPath(); x.moveTo(cx + Math.cos(a) * (R0 + W * 0.03), cx + Math.sin(a) * (R0 + W * 0.03)); x.lineTo(cx + Math.cos(a) * (R0 + W * 0.03 + h), cx + Math.sin(a) * (R0 + W * 0.03 + h)); x.stroke(); }
}
function ncAnalyse(id, stream) { var r = NR; try { r.ac = r.ac || new (window.AudioContext || window.webkitAudioContext)(); if (r.ac.state === 'suspended') r.ac.resume(); var s = r.ac.createMediaStreamSource(stream), n = r.ac.createAnalyser(); n.fftSize = 512; s.connect(n); r.an[id] = { node: n, buf: new Float32Array(n.fftSize), src: s }; } catch (e) { /* المتصفح لا يدعم: يبقى مؤشر «talk» من الخادم */ } }
// ---------- الصوت: WebRTC مباشر (Perfect negotiation)
function ncPcEnsure(id) {
  var r = NR; if (!r || r.pcs[id] || id === r.me.id) return r && r.pcs[id]; if (r.via !== 'mesh') return null;
  var pc = new RTCPeerConnection(ncRelayOnly() ? { iceServers: r.ice, iceTransportPolicy: 'relay' } : { iceServers: r.ice }), o = { pc: pc, polite: r.me.id > id, making: false, ignore: false, audio: null }; r.pcs[id] = o;
  pc.addTransceiver('audio', { direction: 'sendrecv' });
  if (r.mic && r.micOn) { var tr = r.mic.getAudioTracks()[0]; pc.getTransceivers()[0].sender.replaceTrack(tr); }
  pc.onnegotiationneeded = function () { o.making = true; pc.setLocalDescription().then(function () { ncSend({ t: 'sig', to: id, d: { desc: pc.localDescription } }); })['catch'](function () { /* */ }).then(function () { o.making = false; }); };
  pc.onicecandidate = function (e) { if (e.candidate) ncSend({ t: 'sig', to: id, d: { cand: e.candidate } }); };
  pc.ontrack = function (e) { var st = e.streams[0] || new MediaStream([e.track]); if (!o.audio) { o.audio = new Audio(); o.audio.autoplay = true; o.audio.playsInline = true; } o.audio.srcObject = st; var pr = o.audio.play(); if (pr && pr['catch']) pr['catch'](function () { ncAudioBlocked(); }); ncAnalyse(id, st); };
  pc.onconnectionstatechange = function () { if (pc.connectionState === 'failed') { try { pc.restartIce(); } catch (e) { /* */ } } };
  return o;
}
function ncSig(from, d) {
  var r = NR; if (!r) return; if (!r.via) { r.sigq.push([from, d]); return; } var o = ncPcEnsure(from); if (!o) return; var pc = o.pc;
  if (d.desc) { var col = d.desc.type === 'offer' && (o.making || pc.signalingState !== 'stable'); o.ignore = !o.polite && col; if (o.ignore) return;
    pc.setRemoteDescription(d.desc).then(function () { if (d.desc.type === 'offer') return pc.setLocalDescription().then(function () { ncSend({ t: 'sig', to: from, d: { desc: pc.localDescription } }); }); })['catch'](function () { /* */ }); }
  else if (d.cand) pc.addIceCandidate(d.cand)['catch'](function () { if (!o.ignore) { /* */ } });
}
function ncPcClose(id) { var r = NR, o = r && r.pcs[id]; if (!o) return; try { o.pc.close(); } catch (e) { /* */ } if (o.audio) o.audio.srcObject = null; delete r.pcs[id]; if (r.an[id]) { try { r.an[id].src.disconnect(); } catch (e) { /* */ } delete r.an[id]; } }
function ncAudioBlocked() { if (NR && !NR._ab) { NR._ab = 1; ncToast('المتصفح وقف الصوت لحد ما تتفاعل', '', ['شغّل الصوت', function () { Object.keys(NR.pcs).forEach(function (k) { var a = NR.pcs[k].audio; if (a) a.play(); }); if (NR.lk) NR.lk.startAudio(); Object.keys(NR.sfuEls || {}).forEach(function (k) { var e = NR.sfuEls[k].el; if (e) { var p = e.play(); if (p && p['catch']) p['catch'](function () { /* */ }); } }); if (NR.ac) NR.ac.resume(); NR._ab = 0; }]); } }
function ncMic(on) {
  var r = NR; if (!r) return;
  if (on && !r.me.canSpeak && !r.me.host) { ncToast('الكلام في الغرفة دي بإذن المضيف — ارفع إيدك', '', ['ارفع إيدي', function () { NCA.hand(); }]); return; }
  var apply = function () { var tr = on && r.mic ? r.mic.getAudioTracks()[0] : null; if (r.mic) r.mic.getAudioTracks().forEach(function (t) { t.enabled = !!on; });
    Object.keys(r.pcs).forEach(function (k) { var tc = r.pcs[k].pc.getTransceivers()[0]; if (tc && tc.sender) tc.sender.replaceTrack(tr); });
    r.micOn = !!on; if (r.sfu && r.sfu.mic) r.sfu.mic(!!on); if (on) r.hand = false; ncSend({ t: 'pres', mic: r.micOn, hand: r.hand, mode: r.mode, page: r.page }); r.peers[r.me.id].mic = r.micOn; ncDockUi(); ncPeopleUi(); if (typeof ncSrUpdate === 'function') ncSrUpdate(); };
  if (on && !r.mic) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return ncToast('المتصفح ده مش بيدعم المايك. جرّب Chrome أو Safari حديث.', 'err');
    var b = NCX.root.querySelector('#ncmic'); if (b) b.innerHTML = '<span class="nthink"><i><b></b><b></b><b></b></i></span>';
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (s) { if (!NR) { s.getTracks().forEach(function (t) { t.stop(); }); return; } ncDn(s).then(function (d) { if (NR !== r) { d.stop(); s.getTracks().forEach(function (t) { t.stop(); }); return; } r.micRaw = s; r.dnStop = d.stop; r.mic = d.ms; ncAnalyse(r.me.id, s); apply(); }); },
      function (e) { r.micBlocked = 1; ncDockUi(); ncToast(e && e.name === 'NotAllowedError' ? 'المايك مقفول من المتصفح. افتحه من علامة القفل جنب العنوان.' : 'مش لاقيين مايك شغال على الجهاز.', 'err'); });
    return;
  }
  apply();
}
function ncDockUi() {
  var r = NR, b = NCX.root.querySelector('#ncmic'); if (!b || !r) return; var can = r.me.canSpeak || r.me.host;
  b.className = 'nmic' + (r.micOn ? ' on' : '') + (r.micBlocked ? ' blocked' : ''); b.setAttribute('aria-pressed', r.micOn); b.title = (r.micOn ? 'اقفل المايك' : can ? 'افتح المايك' : 'الكلام بإذن') + ' (M)';
  b.innerHTML = nci(r.micOn ? 'mic' : 'micoff') + (r.micOn ? '<span class="lvl"><i></i><i></i><i></i><i></i></span>' : '') + '<span class="tx">' + (r.micOn ? 'بتتكلم' : can ? 'افتح المايك' : 'بتسمع') + '</span><span class="lb">' + (r.micOn ? 'الميك مفتوح' : 'الميك') + '</span>';
  var h = NCX.root.querySelector('#nchand'); if (h) { h.classList.toggle('on', r.hand); h.setAttribute('aria-pressed', r.hand); }
}
// ---------- اللوحة الجانبية: المحادثة والملاحظات والناس والمساعد
function ncTabsUi() {
  var r = NR, t = NCX.root.querySelector('.nstabs'); if (!t) return; var n = Object.keys(r.peers).length;
  t.innerHTML = [['chat', 'chat', 'المحادثة', r.unread], ['notes', 'notes', 'الملاحظات', 0], ['people', 'users', ncAr(n), 0]].concat(r.room.perms.ai ? [['ai', 'spark', 'المساعد', 0]] : []).map(function (x) { return '<button type="button" role="tab" class="' + (r.side === x[0] ? 'on' : '') + '" aria-selected="' + (r.side === x[0]) + '" data-nc="side" data-v="' + x[0] + '">' + nci(x[1]) + '<span>' + x[2] + '</span>' + (x[3] ? '<span class="cnt">' + ncAr(x[3]) + '</span>' : '') + '</button>'; }).join('') + '<button type="button" class="nic" data-nc="side" data-v="" aria-label="اقفل اللوحة" style="flex:none;width:42px;height:42px">' + nci('x') + '</button>';
}
function ncSideUi() {
  var r = NR, s = NCX.root.querySelector('#ncside'); if (!s || !r) return; s.classList.toggle('shut', !r.side); ncTabsUi(); ncDockOn(); var b = NCX.root.querySelector('#ncsb'), f = NCX.root.querySelector('#ncsf'); if (!r.side) return;
  if (r.side === 'chat') { r.unread = 0; ncTabsUi(); ncDockOn(); b.innerHTML = (r.chat.length ? r.chat.map(ncMsgHtml).join('') : '<div class="nempty" style="flex-direction:column;text-align:center;border:0;background:none">' + ncArt('floor') + '<div><h3>لسه محدش كتب</h3><p>ابدأ بسؤال، أو ظلل جملة من الكتاب وابعتها هنا.</p></div></div>') + (r.ai && r.ai.busy && r.ai.auto ? '<div class="nmsg ai think"><span class="nav" style="background:#5B4BC4">' + nci('spark').replace('class="ni"', 'class="ni" style="width:16px;height:16px;color:#fff"') + '</span><div class="b"><div class="h"><b>Nutrition AI ✨</b></div><span class="nthink"><i><b></b><b></b><b></b></i> بيقرا الصفحة ويرد…</span></div></div>' : '');
    var ai = r.room.perms.ai, on = ai && r.chatAi;
    f.innerHTML = (r.ref ? '<div class="nqref"><span>اقتباس من صفحة ' + ncAr(r.ref.p) + ':</span><q dir="auto">“' + ncEsc(r.ref.q.slice(0, 140)) + '”</q><button type="button" data-nc="refClear" aria-label="شيل الاقتباس">' + nci('x') + '</button></div>' : '')
      + '<form class="ncompose' + (on ? ' aion' : '') + '" id="ncform"><button type="button" class="cb" data-nc="reacts" aria-label="تفاعل بإيموجي" title="تفاعل">' + nci('smile') + '</button>' + (ai ? '<button type="button" class="cb ai' + (on ? ' on' : '') + '" data-nc="chatAi" aria-pressed="' + !!on + '" title="اسأل Nutrition AI">' + nci('spark') + '</button>' : '')
      + '<textarea id="ncmsg" rows="1" maxlength="1000" placeholder="' + (on ? 'اسأل Nutrition AI عن ' + (r.ref ? 'الجملة دي' : 'الصفحة المفتوحة') + '…' : 'اكتب رسالة… (Enter للإرسال)') + '" aria-label="رسالة"></textarea><button type="submit" class="nb teal" style="width:44px;padding:0" aria-label="إرسال">' + nci('next') + '</button></form>';
    var fm = f.querySelector('form'), ta = f.querySelector('textarea'); fm.onsubmit = function (e) { e.preventDefault(); var v = ta.value.trim(); if (!v) return; if (r.chatAi && ai) { ta.value = ''; return ncAiAsk(v); } ncSend({ t: 'chat', text: v, ref: r.ref || null }); r.ref = null; ta.value = ''; ta.style.height = ''; var q = f.querySelector('.nqref'); if (q) q.remove(); };
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); fm.requestSubmit ? fm.requestSubmit() : fm.onsubmit(e); } }); ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; });
    b.scrollTop = b.scrollHeight; return; }
  if (r.side === 'people') { b.innerHTML = '<p class="nvol">' + ncEsc(ncVoLabel()) + '</p><div class="nppl">' + Object.keys(r.peers).map(function (k) { var p = r.peers[k]; return '<div class="r">' + ncAv(p.name, p.color) + '<div><b>' + ncEsc(p.name) + (p.id === r.me.id ? ' (انت)' : '') + '</b><small>' + (p.host ? 'المضيف • ' : '') + (p.mic ? 'المايك مفتوح' : p.hand ? '✋ رافع إيده' : 'بيسمع') + (p.mode ? ' • ' + ({ book: 'في الكتاب', board: 'على السبورة', content: 'في الخلاصة' }[p.mode] || '') + (p.mode === 'book' && p.page ? ' ص ' + ncAr(p.page) : '') : '') + '</small></div><div class="acts">' + (p.mode === 'book' && p.page && p.id !== r.me.id ? '<button type="button" class="nb soft sm" data-nc="goto" data-v="' + p.page + '">روح لصفحته</button>' : '') + (r.me.host && p.id !== r.me.id ? (p.canSpeak || p.mic ? '<button type="button" class="nb ghost sm" data-nc="grant" data-v="' + p.id + ':0">اقفل مايكه</button>' : '<button type="button" class="nb soft sm" data-nc="grant" data-v="' + p.id + ':1">اسمح بالكلام</button>') + '<button type="button" class="nb ghost sm" data-nc="present" data-v="' + p.id + '">' + (r.state.presenter === p.id ? 'المقدّم ✓' : 'اجعله مقدّم') + '</button>' : '') + '</div></div>'; }).join('') + '</div>'; f.innerHTML = r.me.host ? '<button type="button" class="nb ghost sm" data-nc="endRoom" style="width:100%">إنهاء الجلسة للكل</button>' : ''; return; }
  if (r.side === 'notes') return typeof ncNotesUi === 'function' ? ncNotesUi(b, f) : (b.innerHTML = '');
  if (r.side === 'ai') return typeof ncAiUi === 'function' ? ncAiUi(b, f) : (b.innerHTML = '');
}
function ncMsgHtml(c) { return '<div class="nmsg' + (c.ai ? ' ai' : '') + '">' + (c.ai ? '<span class="nav" style="background:#5B4BC4">' + nci('spark').replace('class="ni"', 'class="ni" style="width:16px;height:16px;color:#fff"') + '</span>' : ncAv(c.name, c.color)) + '<div class="b"><div class="h"><b>' + ncEsc(c.name) + (c.ai ? ' ✨' : '') + '</b>' + (c.ai ? '<span>طلبه ' + ncEsc(c.asker) + '</span>' : '') + '<time>' + new Date(c.ts).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }) + '</time></div>' + (c.ref && c.ref.q ? '<div class="qh">اقتباس من صفحة ' + ncAr(c.ref.p) + ':</div><button type="button" class="ref" dir="auto" data-nc="goto" data-v="' + c.ref.p + '" title="روح للصفحة">“' + ncEsc(c.ref.q) + '”</button>' : '') + '<div class="t">' + ncEsc(c.text) + '</div></div></div>'; }
function ncChatAdd(c) { var r = NR; if (r.side !== 'chat') { if (c.by !== r.me.id && !c.ai) ncToast(c.name + ': ' + c.text.slice(0, 60), '', ['رد', function () { NCA.side('chat'); }]); return; } var b = NCX.root.querySelector('#ncsb'); if (!b) return; if (r.chat.length === 1) b.innerHTML = ''; var near = b.scrollHeight - b.scrollTop - b.clientHeight < 80; b.insertAdjacentHTML('beforeend', ncMsgHtml(c)); if (near || c.by === r.me.id) b.scrollTop = b.scrollHeight; }
// ---------- الخلاصة (وضع «المحتوى»): أجندة الجلسة + كل التظليلات والتعليقات مرتبة بالصفحة + ملاحظات المساعد
function ncSheetUi() {
  var r = NR, el = NCX.root.querySelector('#ncsheet'); if (!el || !r) return; var H = Object.keys(r.hls).map(function (k) { return r.hls[k]; }).filter(function (h) { return h.k !== 'mark'; }).sort(function (a, b) { return a.p - b.p || a.s - b.s; }), ai = r.notes.filter(function (n) { return n.k === 'ai' && n.ai; }), mine = r.notes.filter(function (n) { return n.k === 'mine' || n.k === 'q' || n.k === 'todo'; });
  var h = '<div class="in"><span class="nlive" style="background:var(--nc-crema);color:var(--nc-roast)">' + nci('sheet').replace('class="ni"', 'class="ni" style="width:14px;height:14px"') + ' خلاصة الجلسة • بتتحدّث لحظياً</span><h2 style="margin-top:12px">' + ncEsc(r.room.title) + '</h2>' + (r.room.topic ? '<p style="color:var(--nc-mut);margin-top:6px;font-size:17px">' + ncEsc(r.room.topic) + '</p>' : '');
  h += '<h3>' + nci('hl') + ' اللي ظللناه (' + ncAr(H.length) + ')</h3>' + (H.length ? H.map(function (x) { return '<button type="button" class="nquote" style="--qc:' + ncEsc(x.col) + '" data-nc="gohl" data-v="' + x.id + '">«' + ncEsc(x.q) + '»' + (x.txt ? '<div style="margin-top:6px;color:var(--nc-ink2)">💬 ' + ncEsc(x.txt) + '</div>' : '') + '<small>صفحة ' + ncAr(x.p) + ' • ' + ncEsc(x.name) + (x.rep && x.rep.length ? ' • ' + ncAr(x.rep.length) + ' رد' : '') + '</small></button>'; }).join('') : '<p style="color:var(--nc-mut)">لما حد يظلل جملة في الكتاب هتتجمع هنا مرتبة بالصفحة.</p>');
  if (ai.length) h += '<h3>' + nci('spark') + ' ملخصات المساعد</h3>' + ai.map(function (n) { return '<div class="nairesult">' + ncAiHtml(n.ai) + '<div class="src"><span>' + ncEsc(new Date(n.ts).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' })) + '</span><span>طلبه ' + ncEsc(n.name) + '</span></div></div>'; }).join('');
  h += '<h3>' + nci('notes') + ' ملاحظات وأسئلة</h3>' + (mine.length ? mine.map(function (n) { return '<div class="nquote" style="--qc:' + ncEsc(n.color) + '">' + (n.k === 'q' ? '❓ ' : n.k === 'todo' ? '📌 ' : '') + ncEsc(n.txt) + '<small>' + ncEsc(n.name) + (n.p ? ' • ص ' + ncAr(n.p) : '') + '</small></div>'; }).join('') : '<p style="color:var(--nc-mut)">من تبويب «الملاحظات» في اللوحة الجانبية.</p>');
  el.innerHTML = h + '</div>';
}
function ncAiHtml(a) { return typeof ncAiRender === 'function' ? ncAiRender(a) : ''; }
// ---------- سحب وإفلات الملفات على الغرفة
function ncStageDrop() {
  var st = NCX.root.querySelector('#ncstage'); if (!st) return;
  st.addEventListener('dragover', function (e) { if (e.dataTransfer && [].some.call(e.dataTransfer.types || [], function (t) { return t === 'Files'; })) { e.preventDefault(); st.style.outline = '3px dashed #57C9B3'; st.style.outlineOffset = '-10px'; } });
  st.addEventListener('dragleave', function (e) { if (e.target === st || !st.contains(e.relatedTarget)) st.style.outline = ''; });
  st.addEventListener('drop', function (e) { st.style.outline = ''; var f = e.dataTransfer && e.dataTransfer.files[0]; if (!f) return; e.preventDefault();
    if (/pdf/.test(f.type) || /\.pdf$/i.test(f.name)) { if (!NR.me.host) return ncToast('المضيف بس يقدر يرفع الكتاب', 'err'); return ncBookUpload(f); }
    if (/^image\//.test(f.type)) { if (typeof ncBoardImage === 'function') { if (NR.mode !== 'board') NCA.mode('board'); return ncBoardImage(f, e.clientX, e.clientY); } }
    ncToast('اسحب ملف PDF (للكتاب) أو صورة (للسبورة)', 'err'); });
}
function ncBookUpload(f) {                                            // 2.64: لحد ١٥٠ ميجا، على أجزاء (ncBookSend)
  if (f.size > NC_BOOK_MAX) return ncToast(ncBookBig(), 'err');
  if (!confirm('هترفع «' + f.name + '» للحاضرين في الغرفة دي بس. عندك حق مشاركته لغرض الدراسة؟' + (NR.room.hasBook ? '\nهيحل محل الكتاب الحالي وتظليلاته.' : ''))) return;
  var t = ncToast('بنرفع الكتاب…'), id = NR.id;
  ncBookSend(id, f, f.name.replace(/\.pdf$/i, ''), function (p) { var e = NCX.root && NCX.root.querySelector('.ntoast:last-child span'); if (e) e.textContent = 'بنرفع الكتاب ' + ncAr(Math.round(p * 100)) + '٪'; }, function () { return !!NR && NR.id === id; })
    .then(function () { if (NR && NR.id === id && NR.mode !== 'book') NCA.mode('book'); }, function (e) { ncToast(e.message, 'err'); }); return t;
}
// ---------- تفاعلات عائمة وتنبيه صوتي خفيف
function ncFly(e, id) { var st = NCX.root.querySelector('#ncstage'), seat = NCX.root.querySelector('.nseat[data-id="' + id + '"]'); if (!st) return; var b = st.getBoundingClientRect(), x = seat ? seat.getBoundingClientRect().left - b.left + 10 : b.width / 2 + (Math.random() - 0.5) * 200; var d = document.createElement('div'); d.className = 'nfly'; d.textContent = e; d.style.left = x + 'px'; d.style.bottom = '90px'; st.appendChild(d); setTimeout(function () { d.remove(); }, 2500); }
function ncChime(up) { try { var r = NR; r.ac = r.ac || new (window.AudioContext || window.webkitAudioContext)(); if (r.ac.state !== 'running') return; var o = r.ac.createOscillator(), g = r.ac.createGain(); o.type = 'sine'; o.frequency.value = up ? 660 : 440; g.gain.value = 0.0001; o.connect(g); g.connect(r.ac.destination); var t = r.ac.currentTime; g.gain.exponentialRampToValueAtTime(0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.frequency.exponentialRampToValueAtTime(up ? 990 : 330, t + 0.3); o.start(t); o.stop(t + 0.4); } catch (e) { /* */ } }
// ---------- الأوامر
Object.assign(NCA, {
  leave: function () { if (NCX.guest) return ncGuestBye(); ncRoomLeave(); ncGo('#nc'); },
  leaveAsk: function () { if (innerWidth > 720) return NCA.home(); if (confirm('تخرج من الطاولة؟')) NCA.leave(); },
  boardTg: function () { var r = NR; NCA.mode(r.mode === 'board' ? (r.room.hasBook || r.room.type === 'book' || r.room.type === 'journal' ? 'book' : 'content') : 'board'); },
  chatAi: function () { var r = NR; r.chatAi = !r.chatAi; ncSideUi(); var t = NCX.root.querySelector('#ncmsg'); if (t) t.focus(); },
  refClear: function () { NR.ref = null; NR.aiCtx = null; ncSideUi(); },
  mic: function () { ncMic(!NR.micOn); },
  hand: function () { var r = NR; r.hand = !r.hand; ncSend({ t: 'pres', mic: r.micOn, hand: r.hand, mode: r.mode, page: r.page }); r.peers[r.me.id].hand = r.hand; ncDockUi(); ncPeopleUi(); if (r.hand) ncToast('رفعت إيدك — المضيف هيشوفها', 'ok'); },
  reacts: function (v, btn) { var old = NCX.root.querySelector('.nreact'); if (old) return old.remove(); var d = document.createElement('div'); d.className = 'nreact'; d.innerHTML = ['👏', '💡', '❤️', '😂', '🤔', '☕'].map(function (e) { return '<button type="button" data-nc="react" data-v="' + e + '" aria-label="' + e + '">' + e + '</button>'; }).join(''); var st = btn.closest('#ncsf') || NCX.root.querySelector('#ncstage'), b = btn.getBoundingClientRect(), s = st.getBoundingClientRect(); if (st.id === 'ncsf') d.classList.add('up'); d.style.left = Math.max(8, Math.min(s.width - 300, b.left - s.left - 120)) + 'px'; st.appendChild(d); setTimeout(function () { document.addEventListener('pointerdown', function h(e) { if (!d.contains(e.target)) { d.remove(); document.removeEventListener('pointerdown', h); } }); }, 0); },
  react: function (e) { ncSend({ t: 'react', e: e }); var d = NCX.root.querySelector('.nreact'); if (d) d.remove(); },
  side: function (v) { var r = NR; r.side = r.side === v && v !== 'ai' ? '' : v || ''; if (r.side === 'ai' && v === 'ai' && NCX.root.querySelector('#ncside:not(.shut)') && r._sideWas === 'ai') r.side = ''; r._sideWas = r.side; ncSideUi(); setTimeout(ncTopUi, 400); if (r.side === 'chat') { var t = NCX.root.querySelector('#ncmsg'); if (t && innerWidth > 720) t.focus(); } },
  mode: function (v) { var r = NR; if (innerWidth <= 720) NCX.root.querySelector('#ncstage').classList.remove('voice'); if (r.me.host || r.state.presenter === r.me.id) ncSend({ t: 'st', mode: v }); else if (r.follow && r.state.follow) { r.follow = false; ncToast('بتتصفح لوحدك دلوقتي — «اتبع» يرجعك للعرض', '', ['اتبع', function () { NCA.follow(); }]); } ncSetMode(v); },
  follow: function () { var r = NR; if (r.me.host || r.state.presenter === r.me.id) { ncSend({ t: 'st', follow: !r.state.follow, page: r.page, mode: r.mode, vp: typeof ncBoardVp === 'function' ? ncBoardVp() : null }); ncToast(r.state.follow ? 'وقّفت «اتبعني»' : 'الكل بيتبعك دلوقتي: الصفحة والسبورة', 'ok'); return; } r.follow = !r.follow; if (r.follow) { if (r.state.mode && r.state.mode !== r.mode) ncSetMode(r.state.mode); if (typeof ncBookFollow === 'function') ncBookFollow(); if (typeof ncBoardFollow === 'function') ncBoardFollow(); } ncTopUi(); },
  invite: function () { ncInvite(); },
  waSend: function (v, b) {                                           // 2.63 واتساب: رابط واحد للكل (الضيوف يدخلوا بالاسم، وأخصائيي زنها بحسابهم مباشرة)
    var r = NR, w = null; try { w = window.open('', '_blank'); } catch (e) { w = null; }      // تُفتح قبل الطلب علشان مانع النوافذ
    var go = function (u, all) { var url = 'https://wa.me/?text=' + encodeURIComponent(ncInviteMsg(u, all)); if (w && !w.closed) w.location.href = url; else location.href = url; };
    if (v === 'p' || !r.room.isHost || NCX.guest) return go(ncProUrl(), 0);
    if (r.room.gk) return go(ncGuestUrl(r.room.gk), 1);
    b.disabled = true; ncApi('POST', '/room/' + r.id + '/glink', { on: true }).then(function (j) { b.disabled = false; if (NR !== r) return; r.room.gk = j.gk; go(ncGuestUrl(j.gk), 1); var m = NCX.root.querySelector('.nmodal'); if (m) { m.remove(); ncInvite(); } }, function (e) { b.disabled = false; if (w) try { w.close(); } catch (er) { /* */ } ncToast(e.message, 'err'); });
  },
  invCopy: function (k) { var r = NR; ncCopy(k === 'g' ? ncGuestUrl(r.room.gk) : ncProUrl(), k === 'g' ? 'اتنسخ رابط الضيوف — ابعته لأي حد' : r.room.priv === 'invite' ? 'اتنسخ رابط الدعوة (فيه مفتاح الغرفة)' : 'اتنسخ رابط الغرفة'); },
  glink: function (v, b) {                                            // 2.63 المضيف يفتح رابط الضيوف أو يجدده أو يقفله
    var r = NR; if (v === 'off' && !confirm('تقفل رابط الضيوف؟ الضيوف الموجودين هيخرجوا والرابط القديم مش هيشتغل.')) return; if (v === 'renew' && !confirm('رابط جديد؟ الرابط القديم هيبطل يشتغل للي لسه مادخلوش.')) return;
    b.disabled = true; ncApi('POST', '/room/' + r.id + '/glink', { on: v !== 'off', renew: v === 'renew' }).then(function (j) { if (NR !== r) return; r.room.gk = j.gk || ''; var m = NCX.root.querySelector('.nmodal'); if (m) m.remove(); ncInvite(); if (j.gk) ncCopy(ncGuestUrl(j.gk), 'رابط الضيوف جاهز واتنسخ'); else ncToast('اتقفل رابط الضيوف', 'ok'); }, function (e) { b.disabled = false; ncToast(e.message, 'err'); });
  },
  grant: function (v) { var p = v.split(':'); ncSend({ t: 'grant', id: p[0], speak: p[1] === '1' }); },
  present: function (id) { ncSend({ t: 'st', presenter: NR.state.presenter === id ? '' : id }); },
  endRoom: function () { if (!confirm('تنهي الجلسة للكل؟')) return; ncApi('POST', '/room/' + NR.id + '/end', {}).then(function () { ncEnded(); }, function (e) { ncToast(e.message, 'err'); }); },
  goto: function (p) { if (NR.mode !== 'book') NCA.mode('book'); if (typeof ncBookGo === 'function') setTimeout(function () { ncBookGo(+p, 1); }, 60); },
  gohl: function (id) { var h = NR.hls[id]; if (!h) return; NCA.goto(h.p); setTimeout(function () { if (typeof ncBookFlash === 'function') ncBookFlash(id); }, 700); },
  keys: function () { ncModal('اختصارات الكيبورد', '<div class="nkeys">' + [['M', 'افتح/اقفل المايك'], ['Shift H', 'ارفع/نزّل إيدك'], ['1 / 2 / 3', 'الكتاب / السبورة / الخلاصة'], ['/', 'اكتب في المحادثة'], ['← →', 'قلّب الصفحة'], ['V P S R O A T N E H', 'أدوات السبورة: تحديد، قلم، ورقة لاصقة، مستطيل، بيضاوي، سهم، نص، خريطة ذهنية، ممحاة، تحريك'], ['Ctrl Z / Ctrl Shift Z', 'تراجع / إعادة على السبورة'], ['Delete', 'امسح المحدد'], ['Ctrl +/-/0', 'تكبير وتصغير وملاءمة'], ['?', 'النافذة دي'], ['Esc', 'اقفل أي نافذة']].map(function (k) { return '<span>' + k[0].split(' ').map(function (x) { return '<kbd>' + x + '</kbd>'; }).join(' ') + '</span><span>' + k[1] + '</span>'; }).join('') + '</div>'); }
});
function ncCopy(u, msg) { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject())['catch'](function () { prompt('انسخ الرابط', u); }).then(function () { ncToast(msg, 'ok'); }); }
function ncProUrl() { var r = NR; return (location.protocol === 'file:' ? ncBase() + '/' : location.origin + location.pathname) + '#nc/r/' + r.id + (r.key ? '?k=' + r.key : ''); }
function ncGuestUrl(gk) { return (ncBase() || location.origin) + '/nc/#' + NR.id + '.' + gk; }
var NC_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2l-.5-.3z"/></svg>';
function ncInviteMsg(u, all) {
  var R = NR.room, when = R.starts && R.starts > Date.now() - 600e3 ? '\n🗓 ' + ncWhen(R.starts) : '';
  return '☕ دعوة لغرفة «' + R.title + '» على نيوترشن كوفي' + (R.host ? ' مع ' + R.host : '') + when + (R.topic ? '\n' + R.topic.slice(0, 160) : '') + '\n\n' + (all ? 'ادخل من الرابط ده باسمك من غير حساب (ولو عندك حساب زنها Pro هتدخل بيه على طول):' : 'ادخل بحسابك على زنها Pro:') + '\n' + u;
}
function ncInvite() {                                                    // 2.63 نافذة الدعوة: رابط الأخصائيين، ورابط الضيوف (من غير حساب) للمضيف
  var r = NR, R = r.room, gk = R.gk, host = R.isHost && !NCX.guest, h = '<div class="ninv">';
  h += '<button type="button" class="ninvwa" data-nc="waSend" data-v="' + (host ? 'g' : 'p') + '">' + NC_WA + '<span><b>ابعت الدعوة على واتساب</b><small>' + (host ? 'رابط واحد للكل: المسجّلين في زنها Pro يدخلوا بحسابهم، والباقي باسمهم من غير حساب' : 'لأخصائيي زنها Pro (رابط الضيوف بيعمله المضيف)') + '</small></span></button>';
  h += '<section><h3>' + nci('users') + ' لأخصائيي «زنها Pro»</h3><p>بيفتحوا الغرفة بحسابهم.' + (R.priv === 'invite' ? ' الغرفة خاصة، والرابط فيه مفتاحها.' : '') + '</p><div class="ninvrow"><code dir="ltr">' + ncEsc(ncProUrl()) + '</code><button type="button" class="ninvb" data-nc="invCopy" data-v="p">' + nci('copy') + ' انسخ</button></div></section>';
  if (host) {
    h += '<section class="ng"><h3>' + nci('link') + ' للضيوف من غير حساب</h3><p>أي حد معاه الرابط يدخل الغرفة دي بس باسمه، من غير تسجيل. مايشوفش باقي الغرف ولا يستخدم المساعد، وتقدر تقفل الرابط في أي وقت.</p>';
    h += gk ? '<div class="ninvrow"><code dir="ltr">' + ncEsc(ncGuestUrl(gk)) + '</code><button type="button" class="ninvb" data-nc="invCopy" data-v="g">' + nci('copy') + ' انسخ</button></div><div class="ninvacts"><button type="button" class="ninvb ghost" data-nc="glink" data-v="renew">رابط جديد</button><button type="button" class="ninvb danger" data-nc="glink" data-v="off">اقفل رابط الضيوف</button></div>'
      : '<button type="button" class="ninvb pri" data-nc="glink" data-v="on">' + nci('plus') + ' اعمل رابط ضيوف</button>';
    h += '</section>';
  } else if (!NCX.guest) h += '<p class="ninvnote">رابط الضيوف (من غير حساب) بيعمله مضيف الغرفة.</p>';
  ncModal('ادعُ حد للغرفة', h + '</div>');
}
function ncModal(t, body) { var m = document.createElement('div'); m.className = 'nmodal'; m.innerHTML = '<div class="box" role="dialog" aria-modal="true" aria-label="' + ncEsc(t) + '"><h2>' + ncEsc(t) + '</h2>' + body + '<div style="margin-top:20px;text-align:left"><button type="button" class="nb soft sm">تمام</button></div></div>'; m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.nb')) m.remove(); }); NCX.root.appendChild(m); m.querySelector('.nb').focus(); return m; }
function ncKeys(e) {
  if (!NR || NCX.view !== 'room') return; var t = e.target, typing = /INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable;
  if (e.key === 'Escape') { var m = NCX.root.querySelector('.nmodal,.nreact,.nnoteform,.ntoc'); if (m) { m.remove(); return; } }
  if (typing) return; var k = e.key;
  if ((k === 'm' || k === 'M') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); return NCA.mic(); }
  if ((k === 'H' || k === 'h') && e.shiftKey) { e.preventDefault(); return NCA.hand(); }
  if (k === '/') { e.preventDefault(); NR.side = ''; return NCA.side('chat'); }
  if (k === '?') { e.preventDefault(); return NCA.keys(); }
  if ((k === '1' || k === '2' || k === '3') && !e.ctrlKey && !e.metaKey) return NCA.mode(['book', 'board', 'content'][+k - 1]);
  if (NR.mode === 'book' && typeof ncBookKey === 'function') return ncBookKey(e);
  if (NR.mode === 'board' && typeof ncBoardKey === 'function') return ncBoardKey(e);
}
window.addEventListener('resize', function () { if (NR && NCX.view === 'room') { ncTopUi(); var st = NCX.root.querySelector('#ncstage'); if (st && innerWidth > 720) st.classList.remove('voice'); } });
document.addEventListener('visibilitychange', function () { if (!document.hidden && NR && NR.ws && NR.ws.readyState > 1) ncConnect(); if (!document.hidden && NCX.view === 'home' && typeof ncHome === 'function') { /* التحديث الدوري يكمل */ } });
window.ncDebug = function () { return NR; };                         // قراءة فقط لاختبارات الجودة
