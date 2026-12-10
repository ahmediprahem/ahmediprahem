// ================= 2.69 Nutrition Coffee — واجهة الكيت (Nutrition Coffee kit): كحلي، Alexandria، ١٩ أيقونة، ولون ثابت لكل عضو
// الملف ده آخر ملف في NC_JS: بيبدّل دوال الواجهة بس (العرض والتنقل)، والمنطق (الاتصال والصوت والتظليل والسبورة والمساعد) هو نفسه.
// الكتاب بيتعرض كنص بيتظبط على عرض الشاشة (١٦px على الأقل) من طبقة نص PDF.js، والتظليل بنفس إزاحات الحروف (s..e) فيفضل متوافق مع أي جهاز.
// ---------- الأيقونات (من مجلد icons في الكيت، 24×24 خط 2). الأربعة الأخيرة اترسمت بنفس الأسلوب: mic-off وupload وlist وusers وpage
var KI = {
  'arrow-diagonal': '<path d="M5 19L19 5M10 5h9v9"/>',
  book: '<path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  'chevron-left': '<path d="M15 6l-6 6 6 6"/>',
  'chevron-right': '<path d="M9 6l6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  cursor: '<path d="M4 3l16 8-7 2-2 7z"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  hand: '<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-3l-2-4a1.5 1.5 0 0 1 2.5-1.5L8 13"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  note: '<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4"/>',
  pencil: '<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  send: '<path d="M20 4L3 11l7 3 3 7z"/>',
  'shape-rect': '<rect x="4" y="6" width="16" height="12" rx="3"/>',
  sparkle: '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',
  sync: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2"/>',
  whiteboard: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M7 13l3-3 3 2 4-4"/>',
  'mic-off': '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M4 4l16 16"/>',
  upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3 6"/>',
  page: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>'
};
function ki(n, s, w) { return '<svg class="ki" width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (KI[n] || '') + '</svg>'; }
// ---------- ألوان الأعضاء: الحلقة / الخلفية / التظليل / النص فوق اللون (جدول الكيت، وأي لون تاني بيتحسب بنفس النسب)
var KM = { '#3DDC97': ['#10314A', '#C9F4DF', '#062A1C'], '#F5B941': ['#3A2E12', '#FCE3A6', '#3A2A05'], '#F27BB0': ['#3A1830', '#FAD3E6', '#5A1838'], '#9B8CFF': ['#241F4A', '#E4E0FF', '#1E1747'], '#5CC8FF': ['#0F2E44', '#D6F1FF', '#062033'] };
function kMix(a, b, t) { var p = function (h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, x = p(a), y = p(b); return '#' + x.map(function (v, i) { return ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join('').toUpperCase(); }
function kmc(c) {
  c = String(c || '').toUpperCase(); if (!/^#[0-9A-F]{6}$/.test(c)) c = '#3DDC97'; var k = KM[c];
  return k ? { c: c, fill: k[0], hl: k[1], on: k[2] } : { c: c, fill: kMix(c, '#0A1033', 0.72), hl: kMix(c, '#FFFFFF', 0.68), on: kMix(c, '#000000', 0.78) };
}
function kSt(c) { var m = kmc(c); return '--m:' + m.c + ';--mf:' + m.fill + ';--mh:' + m.hl + ';--mo:' + m.on; }
function kIni(n) { var f = ncFirst(n || '؟'); return f.charAt(0) || '؟'; }
function kNoEmo(t) { return String(t || '').replace(/[☀-➿⬀-⯿]️?|[\uD83C-\uDBFF][\uDC00-\uDFFF]|️/g, '').replace(/[ \t]{2,}/g, ' ').trim(); }
function kMob() { return innerWidth < 960; }
function kHolder() { var r = NR, s = r.state || {}; return s.presenter ? s.presenter === r.me.id : !!r.me.host; }
function kHolderP() { var r = NR, s = r.state || {}, id = s.presenter; if (id && r.peers[id]) return r.peers[id]; var k; for (k in r.peers) if (r.peers[k].host) return r.peers[k]; return null; }
function kTypeLb(t) { return { book: 'كتاب', journal: 'بحث', case: 'حالة', open: 'مفتوحة' }[t] || (NC_TYPES[t] ? NC_TYPES[t][0] : ''); }
function kAudLb(a, priv) { return priv === 'invite' ? 'بدعوة' : { students: 'طلبة', pro: 'أخصائيين', all: 'الكل' }[a] || ''; }
function kDur(ms) {                                                     // «بقالنا ساعة و١٢ دقيقة»
  var m = Math.max(0, Math.floor(ms / 60000)), h = Math.floor(m / 60), mm = m % 60, u = function (n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : ncAr(n) + ' ' + (n <= 10 ? few : many); };
  if (!m) return 'لسه بادئين'; return 'بقالنا ' + (h ? u(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة') + (mm ? ' و' + u(mm, 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة') : '') : u(mm, 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة'));
}
function ncToast(msg, kind, act, ms) {                                 // نفس التنبيه، مع مدة اختيارية (التراجع ٥ ثواني)
  var root = NCX.root && NCX.root.querySelector('.ntoasts'); if (!root) return; var t = document.createElement('div'); t.className = 'ntoast' + (kind ? ' ' + kind : ''); t.setAttribute('role', kind === 'err' ? 'alert' : 'status');
  t.innerHTML = '<span>' + ncEsc(kNoEmo(msg)) + '</span>' + (act ? '<button type="button">' + ncEsc(act[0]) + '</button>' : ''); if (act) t.querySelector('button').onclick = function () { act[1](); t.remove(); };
  root.appendChild(t); setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 320); }, ms || (kind === 'err' ? 5200 : 3200)); return t;
}
// ---------- هيكل الغرفة: هيدر • صف الأفاتارات (موبايل) • عمود الحاضرين (ديسكتوب) • المسرح (كتاب/سبورة) • الشات والملاحظات • البار السفلي أو بار التحكم
function ncRoomRender() {
  var r = NR, R = r.room, ai = R.perms.ai; r.kv = r.kv || 'book'; r.side = kMob() ? '' : r.side || 'chat'; r.bkFree = false; NCX.root.classList.add('k');
  var tab = function (v, ic, lb, extra) { return '<button type="button" class="k-tab" data-nc="kv" data-v="' + v + '" id="nck' + v + '"><span class="i">' + ki(ic, 20) + '</span>' + (extra || '') + '<span class="l">' + lb + '</span></button>'; };
  var cb = function (id, nc, ic, lb) { return '<button type="button" class="k-cb" id="' + id + '" data-nc="' + nc + '">' + ki(ic, 18) + '<span>' + lb + '</span></button>'; };
  var chips = [kTypeLb(R.type), NC_AUD[R.aud] ? kAudLb(R.aud) : '', NC_COMM[R.comm] && R.comm !== 'general' ? NC_COMM[R.comm][0] : '', R.priv === 'invite' ? 'بدعوة' : ''].filter(Boolean);
  NCX.root.querySelector('.nroom').outerHTML = '<div class="nroom k-room" id="ncroom">'
    + '<div role="banner" class="k-head"><button type="button" class="k-back m" data-nc="leaveAsk" aria-label="رجوع (خروج من الغرفة)">' + ki('chevron-right', 18, 2.2) + '</button><span class="k-logo d" aria-hidden="true">Z</span>'
    + '<div class="k-ttl"><small>Nutrition Coffee</small><h1 title="' + ncEsc(R.title) + '">' + ncEsc(R.title) + '</h1></div><span class="k-live">● مباشر</span>'
    + '<div class="k-chips d">' + chips.map(function (c) { return '<span>' + ncEsc(c) + '</span>'; }).join('') + '</div><span class="sp d"></span>'
    + '<span class="k-clock d">' + ki('clock', 16) + '<span id="nctimer">' + kDur(0) + '</span></span><button type="button" class="k-btn d" data-nc="invite">دعوة ضيف</button><button type="button" class="k-btn red d" data-nc="leaveAsk">مغادرة</button></div>'
    + '<div class="k-ppl m" id="ncmseats" aria-label="الحاضرين"></div>'
    + '<div role="complementary" class="k-mem d" aria-label="الحاضرين"><h2 id="ncmemh"></h2><div class="k-ml" id="ncmem"></div><div id="ncgoal"></div></div>'
    + '<div role="main" class="k-stage" id="ncstage"><div class="k-sbar" id="ncsbar"></div><div class="nview" data-m="book" id="ncvbook"></div><div class="nview" data-m="board" id="ncvboard"></div><div class="k-pctl d" id="ncpctl"></div></div>'
    + '<div role="region" class="k-side" id="ncside" aria-label="الشات والملاحظات"><div class="k-stabs" id="ncstabs" role="tablist"></div><div class="k-sb" id="ncsb"></div><div class="k-sf" id="ncsf"></div></div>'
    + '<div role="navigation" class="k-nav m" aria-label="التنقل في الغرفة">' + tab('book', 'book', 'الكتاب') + tab('board', 'pencil', 'السبورة') + '<button type="button" class="k-mic" id="ncmic" data-nc="mic" aria-pressed="false"></button>' + tab('chat', 'chat', 'الشات', '<span class="k-badge" id="ncunread" hidden></span>') + tab('notes', 'note', 'ملاحظات') + '</div>'
    + '<div role="toolbar" class="k-ctl d" aria-label="التحكم">' + cb('ncmicd', 'mic', 'mic', 'الميك') + cb('nchand', 'hand', 'hand', 'ارفع إيدك') + cb('nchl', 'kHl', 'pencil', 'ظلّل') + cb('ncbdb', 'boardTg', 'whiteboard', 'السبورة') + cb('ncnoteb', 'kNote', 'note', 'ملاحظة') + '</div>'
    + '</div>';
  ncPeopleUi(); ncDockUi(); ncSideUi(); ncTopUi(); ncStageDrop(); ncTick(); ncVoiceLoop(); kRoomAttr();
  if (r.me.host && !R.hasBook && (R.type === 'book' || R.type === 'journal')) ncToast('ارفع الكتاب: اسحب ملف PDF على الغرفة، أو من «الكتاب»', '');
}
function kRoomAttr() { var r = NR, el = NCX.root && NCX.root.querySelector('#ncroom'); if (!el || !r) return; el.setAttribute('data-kv', kMob() ? r.kv : r.mode); el.setAttribute('data-mode', r.mode || 'book'); }
function ncTick() { var t = NCX.root.querySelector('#nctimer'); if (!t || !NR) return; t.textContent = kDur(Date.now() - (NR.room.liveAt || NR.joinedAt)); setTimeout(ncTick, 15000); }
function ncSetMode(m, quiet) {
  var r = NR; if (!r || !NCX.root.querySelector('#ncstage')) return; if (m !== 'board') m = 'book'; r.mode = m;
  [].forEach.call(NCX.root.querySelectorAll('.nview'), function (v) { v.classList.toggle('off', v.getAttribute('data-m') !== m); });
  if (kMob() && (r.kv === 'book' || r.kv === 'board' || !r.kv)) r.kv = m;
  kRoomAttr();
  if (m === 'book' && typeof ncBookMount === 'function') ncBookMount(NCX.root.querySelector('#ncvbook'));
  if (m === 'board' && typeof ncBoardMount === 'function') { ncBoardMount(NCX.root.querySelector('#ncvboard')); kBoardBar(); }
  ncTopUi(); ncDockOn(); ncPeopleUi(); ncSend({ t: 'pres', mic: r.micOn, hand: r.hand, mode: m, page: r.page });
}
function kKv(v) {                                                       // التنقل في البار السفلي: الكتاب / السبورة / الشات / ملاحظات
  var r = NR; if (!r) return; r.kv = v;
  if (v === 'book' || v === 'board') { if (kMob()) r.side = ''; if (r.mode !== v) NCA.mode(v); else { kRoomAttr(); if (v === 'book') ncBookLayout(); else if (typeof ncBoardSize === 'function') ncBoardSize(); } }
  else { r.side = v === 'notes' ? 'notes' : r.side === 'ai' ? 'ai' : 'chat'; kRoomAttr(); }
  ncSideUi(); ncDockOn(); ncPeopleUi(); ncTopUi();
}
function ncTopUi() {
  var r = NR, sb = NCX.root && NCX.root.querySelector('#ncsbar'); if (!sb || !r) return; ncDockOn(); kRoomAttr();
  if (r.mode === 'board') { var p = r.state.page || r.page; sb.innerHTML = '<span class="t">السبورة المشتركة • الكل بيرسم مع بعض</span>' + (p && r.room.hasBook ? '<span class="k-pg">من ص ' + ncAr(p) + '</span>' : ''); return; }
  kSyncUi();
}
function kSyncUi() {                                                    // الصفحة المشتركة (غ١): ماسك القراية بيقلّب للكل، والباقي بيقلّب لنفسه + «ارجع للصفحة المشتركة»
  var r = NR; if (!r || !NCX.root) return; var sb = NCX.root.querySelector('#ncsbar'), hp = kHolderP(), sp = r.state.page || 1, h = '', foot = NCX.root.querySelector('#ncsync');
  if (kHolder()) h = '<span class="k-chip">' + ki('sync', 16) + 'انت ماسك القراية • أي صفحة تقلّبها بتتقلّب للكل</span>';
  else if (r.bkFree) h = '<span class="k-chip free">' + ki('sync', 16) + 'بتقرا لوحدك</span><button type="button" class="k-chip go" data-nc="follow">ارجع للصفحة المشتركة (ص ' + ncAr(sp) + ')</button>';
  else h = '<span class="k-chip">' + ki('sync', 16) + 'الصفحة متزامنة' + (hp ? ' • ' + ncEsc(ncFirst(hp.name)) + ' ماسك القراية' : '') + '</span>';
  if (sb && r.mode !== 'board') sb.innerHTML = h;
  if (foot) foot.innerHTML = kHolder() ? 'انت ماسك القراية • بتقلّب للكل' : r.bkFree ? '<button type="button" data-nc="follow">ارجع للصفحة المشتركة</button>' : hp ? 'متزامن مع ' + ncEsc(ncFirst(hp.name)) : 'الصفحة متزامنة';
}
// ---------- الحاضرين: صف ٥ أفاتارات على الموبايل (أكتر من ٥ ⇐ ٤ + «+N»)، وقائمة على الديسكتوب
function kPeople() { var r = NR; return Object.keys(r.peers).map(function (k) { return r.peers[k]; }).sort(function (a, b) { return (b.host - a.host) || (a.at - b.at); }); }
function kAv(p, cls) { return '<span class="k-avc ' + (cls || '') + '" style="' + kSt(p.color) + '">' + ncEsc(kIni(p.name)) + '</span>'; }
function kStatus(p) { var r = NR; return p.id === r._glow ? 'بيتكلم دلوقتي…' : p.hand ? 'الإيد مرفوعة' : p.mode === 'board' ? 'على السبورة' : p.mic ? 'الميك مفتوح' : 'الميك مقفول'; }
function ncPeopleUi() {
  var r = NR; if (!r || !NCX.root) return; var P = kPeople(), el = NCX.root.querySelector('#ncmseats'), show = P, more = 0;
  if (P.length > 5) { show = P.slice(0, 4); more = P.length - 4; }
  if (el) el.innerHTML = show.map(function (p) { return '<button type="button" class="k-av nms' + (p.id === r._glow ? ' spk' : '') + (p.mic ? '' : ' off') + '" data-id="' + p.id + '" data-nc="ppl" style="' + kSt(p.color) + '" aria-label="' + ncEsc(p.name + (p.host ? '، المضيف' : '') + (p.mic ? '، الميك مفتوح' : '، الميك مقفول') + (p.hand ? '، الإيد مرفوعة' : '')) + '"><span class="c">' + ncEsc(kIni(p.name)) + (p.hand ? '<span class="hd">' + ki('hand', 12, 2.6) + '</span>' : '') + '</span><span class="n">' + ncEsc(ncFirst(p.name)) + '</span></button>'; }).join('')
    + (more ? '<button type="button" class="k-av more" data-nc="ppl" aria-label="كل الحاضرين (' + ncAr(P.length) + ')"><span class="c">+' + ncAr(more) + '</span><span class="n">كمان</span></button>' : '');
  var h = NCX.root.querySelector('#ncmemh'); if (h) h.textContent = 'في الغرفة دلوقتي • ' + ncAr(P.length);
  var ml = NCX.root.querySelector('#ncmem'); if (ml) ml.innerHTML = P.map(function (p) { var pg = p.mode === 'book' && p.page, spk = p.id === r._glow;
    return '<button type="button" class="k-mrow nms' + (spk ? ' spk' : '') + (p.mic ? '' : ' off') + '" data-id="' + p.id + '" data-nc="ppl" data-v="' + p.id + '" style="' + kSt(p.color) + '"><span class="k-avc">' + ncEsc(kIni(p.name)) + (p.hand ? '<span class="hd">' + ki('hand', 12, 2.6) + '</span>' : '') + '</span><span class="t"><b>' + ncEsc(p.name) + (p.host ? ' <small>• المضيف</small>' : '') + (p.id === r.me.id ? ' <small>(انت)</small>' : '') + '</b><span class="s">' + kStatus(p) + '</span></span>' + (pg ? '<span class="k-pgb">ص ' + ncAr(p.page) + '</span>' : '') + '</button>'; }).join('');
  kGoalUi(); if (NCX.root.querySelector('.k-sheet[data-k="ppl"]')) kPplSheet();
}
function ncMSeatsUi() { ncPeopleUi(); }
function kGoalUi() {
  var r = NR, g = NCX.root.querySelector('#ncgoal'); if (!g) return; var n = r.pages || (NB && NB.n) || 0, p = r.state.page || r.page || 1;
  if (!r.room.topic && !n) { g.innerHTML = ''; return; }
  g.innerHTML = '<div class="k-goal"><b>هدف القعدة</b>' + (r.room.topic ? '<span dir="auto">' + ncEsc(r.room.topic) + '</span>' : '') + (n ? '<div class="bar"><i style="width:' + Math.round(100 * p / n) + '%"></i></div><small>ص ' + ncAr(p) + ' من ' + ncAr(n) + (r.room.book ? ' في «' + ncEsc(r.room.book.slice(0, 40)) + '»' : '') + '</small>' : '') + '</div>';
}
function ncVoiceLoop() {                                               // مستوى الصوت ⇐ حلقة نبض حوالين أفاتار اللي بيتكلم (box-shadow) + نبض الميك
  var r = NR; if (!r || !r.alive) return; var t = performance.now();
  if (!r._lt || t - r._lt > 60) { r._lt = t; var best = null, bv = 0.06;
    Object.keys(r.peers).forEach(function (id) { var v = ncLevel(id); r.lvl[id] = (r.lvl[id] || 0) * 0.6 + v * 0.4; if (r.lvl[id] > bv && r.peers[id].mic) { bv = r.lvl[id]; best = id; } });
    if (best) r._quiet = t; var gl = best || (t - (r._quiet || 0) > 900 ? '' : r._glow || '');
    if (gl !== (r._glow || '')) { r._glow = gl; [].forEach.call(NCX.root.querySelectorAll('.nms'), function (e) { e.classList.toggle('spk', e.getAttribute('data-id') === gl); }); [].forEach.call(NCX.root.querySelectorAll('.k-mrow'), function (e) { var p = r.peers[e.getAttribute('data-id')], s = e.querySelector('.s'); if (p && s) s.textContent = kStatus(p); }); }
    var mb = NCX.root.querySelector('#ncmic'); if (mb) mb.style.setProperty('--lv', r.micOn ? Math.min(1, (r.lvl[r.me.id] || 0) * 3).toFixed(2) : 0);
    if (r.micOn && r.me && t - r.talkT > 250) { r.talkT = t; var mv = r.lvl[r.me.id] || 0; if (mv > 0.04 || r._lastSent > 0.04) ncSend({ t: 'talk', v: Math.round(mv * 100) / 100 }); r._lastSent = mv; }
  }
  r.raf = requestAnimationFrame(ncVoiceLoop);
}
function kPplSheet() {                                                  // شيت الحاضرين: ارفع إيدك، الدعوة، وتحكم المضيف (الكلام / ماسك القراية)
  var r = NR, P = kPeople(), h = '<p class="k-mut">' + ncEsc(ncVoLabel()) + '</p><div class="k-ml">' + P.map(function (p) { var me = p.id === r.me.id, acts = '';
    if (p.mode === 'book' && p.page && !me) acts += '<button type="button" class="k-sbtn" data-nc="goto" data-v="' + p.page + '">روح لصفحته</button>';
    if (r.me.host && !me) acts += (p.canSpeak || p.mic ? '<button type="button" class="k-sbtn" data-nc="grant" data-v="' + p.id + ':0">اقفل مايكه</button>' : '<button type="button" class="k-sbtn" data-nc="grant" data-v="' + p.id + ':1">اسمح بالكلام</button>') + '<button type="button" class="k-sbtn' + (r.state.presenter === p.id ? ' on' : '') + '" data-nc="present" data-v="' + p.id + '">' + (r.state.presenter === p.id ? 'هو ماسك القراية' : 'خلّيه يمسك القراية') + '</button>';
    return '<div class="k-mrow' + (p.mic ? '' : ' off') + '" style="' + kSt(p.color) + '"><span class="k-avc">' + ncEsc(kIni(p.name)) + '</span><span class="t"><b>' + ncEsc(p.name) + (me ? ' <small>(انت)</small>' : '') + (p.host ? ' <small>• المضيف</small>' : '') + '</b><span class="s">' + kStatus(p) + (p.mode === 'book' && p.page ? ' • ص ' + ncAr(p.page) : '') + '</span>' + (acts ? '<span class="a">' + acts + '</span>' : '') + '</span></div>'; }).join('') + '</div>';
  var f = '<div class="k-row2"><button type="button" class="k-btn' + (r.hand ? ' on' : '') + '" data-nc="hand" aria-pressed="' + !!r.hand + '">' + ki('hand', 18) + (r.hand ? 'نزّل إيدك' : 'ارفع إيدك') + '</button><button type="button" class="k-btn" data-nc="invite">دعوة ضيف</button></div>' + (r.me.host ? '<button type="button" class="k-btn red wide" data-nc="endRoom">إنهاء القعدة للكل</button>' : '');
  kSheet('ppl', 'في الغرفة دلوقتي • ' + ncAr(P.length), h, f);
}
function kSheet(k, title, body, foot) {                                 // Bottom sheet (موبايل) / نافذة (ديسكتوب) بنفس مقاسات الكيت
  var old = NCX.root.querySelector('.k-sheet'), d = old && old.getAttribute('data-k') === k ? old : null;
  if (old && !d) old.remove();
  if (!d) { d = document.createElement('div'); d.className = 'k-sheet'; d.setAttribute('data-k', k); d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-x]')) d.remove(); }); NCX.root.appendChild(d); }
  d.innerHTML = '<div class="box" role="dialog" aria-modal="true" aria-label="' + ncEsc(title) + '"><span class="grip" aria-hidden="true"></span><div class="hd"><h2>' + ncEsc(title) + '</h2><button type="button" class="k-x" data-x="1" aria-label="اقفل">' + ki('close', 18) + '</button></div><div class="bd">' + body + '</div>' + (foot ? '<div class="ft">' + foot + '</div>' : '') + '</div>';
  return d;
}
function kSheetClose() { var s = NCX.root && NCX.root.querySelector('.k-sheet'); if (s) s.remove(); }
// ---------- الميك (toggle مش تبويب) وإيد مرفوعة
function ncDockUi() {
  var r = NR; if (!r || !NCX.root) return; var can = r.me.canSpeak || r.me.host, b = NCX.root.querySelector('#ncmic'), d = NCX.root.querySelector('#ncmicd');
  var lb = r.micOn ? 'الميك شغال، دوس عشان تقفله' : can ? 'الميك مقفول، دوس عشان تفتحه' : 'الكلام بإذن المضيف — دوس عشان تطلب الكلمة';
  if (b) { b.className = 'k-mic' + (r.micOn ? ' on' : '') + (r.micBlocked ? ' blocked' : ''); b.setAttribute('aria-pressed', r.micOn); b.setAttribute('aria-label', lb); b.title = lb + ' (M)'; b.innerHTML = ki(r.micOn ? 'mic' : 'mic-off', 24, 2.2); }
  if (d) { d.className = 'k-cb' + (r.micOn ? ' on' : ''); d.setAttribute('aria-pressed', r.micOn); d.setAttribute('aria-label', lb); d.innerHTML = ki(r.micOn ? 'mic' : 'mic-off', 18) + '<span>' + (r.micOn ? 'الميك شغال' : 'الميك مقفول') + '</span>'; }
  var h = NCX.root.querySelector('#nchand'); if (h) { h.classList.toggle('on', !!r.hand); h.setAttribute('aria-pressed', !!r.hand); h.lastChild.textContent = r.hand ? 'نزّل إيدك' : 'ارفع إيدك'; }
  if (NCX.root.querySelector('.k-sheet[data-k="ppl"]')) kPplSheet();
}
function ncDockOn() {
  var r = NR; if (!r || !NCX.root) return; var q = function (s) { return NCX.root.querySelector(s); }, mob = kMob();
  ['book', 'board', 'chat', 'notes'].forEach(function (v) { var b = q('#nck' + v); if (!b) return; var on = r.kv === v; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  var vis = mob ? r.kv === 'chat' : r.side === 'chat' || r.side === 'ai'; if (vis) r.unread = 0;
  var u = q('#ncunread'); if (u) { u.hidden = !r.unread; u.textContent = ncAr(Math.min(99, r.unread)); }
  var bd = q('#ncbdb'); if (bd) { bd.classList.toggle('on', r.mode === 'board'); bd.setAttribute('aria-pressed', r.mode === 'board'); }
  var hl = q('#nchl'); if (hl) { hl.classList.toggle('on', !!r.hlMode); hl.setAttribute('aria-pressed', !!r.hlMode); }
}
// ---------- الشات (الجروب / Nutrition AI بس) والملاحظات — على الموبايل شاشة كاملة، وعلى الديسكتوب العمود الشمال
function ncTabsUi() {
  var r = NR, t = NCX.root && NCX.root.querySelector('#ncstabs'); if (!t || !r) return; var ai = r.room.perms.ai, mob = kMob(), L;
  if (mob && r.side === 'notes') { t.innerHTML = ''; t.hidden = true; return; } t.hidden = false;
  L = mob ? [['chat', 'الجروب']].concat(ai ? [['ai', 'Nutrition AI بس']] : []) : [['chat', 'الشات']].concat(ai ? [['ai', 'Nutrition AI']] : [], [['board', 'السبورة'], ['notes', 'ملاحظات']]);
  t.innerHTML = L.map(function (x) { var on = x[0] === 'board' ? r.mode === 'board' : r.side === x[0]; return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-nc="' + (x[0] === 'board' ? 'boardTg' : 'side') + '" data-v="' + x[0] + '">' + x[1] + (x[0] === 'chat' && r.unread && !mob ? ' <span class="k-badge in">' + ncAr(r.unread) + '</span>' : '') + '</button>'; }).join('');
}
function ncSideUi() {
  var r = NR; if (!r || !NCX.root) return; var b = NCX.root.querySelector('#ncsb'), f = NCX.root.querySelector('#ncsf'); if (!b) return; ncTabsUi(); ncDockOn();
  if (!r.side) { if (kMob()) { b.innerHTML = ''; f.innerHTML = ''; } return; }
  if (r.side === 'notes') return kNotesUi(b, f);
  var aiOnly = r.side === 'ai', L = r.chat.filter(function (c) { return !aiOnly || c.ai; });
  b.innerHTML = (L.length ? L.map(ncMsgHtml).join('') : '<div class="k-empty">' + ki(aiOnly ? 'sparkle' : 'chat', 28) + '<b>' + (aiOnly ? 'لسه محدش سأل Nutrition AI' : 'لسه محدش كتب') + '</b><span>' + (aiOnly ? 'ظلّل جملة في الكتاب واختار «اسأل Nutrition AI»، أو اكتب سؤالك هنا.' : 'ابدأ بسؤال، أو ابدأ رسالتك بـ @AI عشان Nutrition AI يرد من الصفحة.') + '</span></div>')
    + (r.ai && r.ai.busy && r.ai.auto ? kThink() : '');
  if (aiOnly && ncAiReady()) b.insertAdjacentHTML('afterbegin', '<div class="k-card">' + ki('sparkle', 18) + '<span>' + (NCX.guest ? 'Nutrition AI متاح لأخصائيي «زنها Pro». الردود اللي بيطلبوها بتظهر هنا للكل.' : 'Nutrition AI محتاج ربط «محطة زنها» من الإعدادات ← زنها. الغرفة شغالة عادي من غيره.') + '</span></div>');
  if (aiOnly && !ncAiReady()) b.insertAdjacentHTML('afterbegin', '<div class="k-tools" role="group" aria-label="أدوات Nutrition AI">' + [['explain', 'اشرح الصفحة'], ['questions', 'أسئلة نقاش'], ['debate', 'مناظرة'], ['board', 'ارسم على السبورة']].map(function (x) { return '<button type="button" class="k-sbtn' + (r.aiTool === x[0] ? ' on' : '') + '" data-nc="kAiTool" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>');
  var ph = aiOnly ? (r.aiTool === 'board' ? 'اكتب المطلوب رسمه على السبورة…' : r.aiTool === 'debate' ? 'الادعاء اللي هنتناظر عليه…' : 'اسأل Nutrition AI عن الصفحة…') : 'اكتب رسالة، أو ابدأ بـ @AI';
  f.innerHTML = (r.ref ? '<div class="k-refc"><span dir="ltr">“' + ncEsc(r.ref.q.slice(0, 120)) + '”</span><small>ص ' + ncAr(r.ref.p) + '</small><button type="button" class="k-x" data-nc="refClear" aria-label="شيل الاقتباس">' + ki('close', 16) + '</button></div>' : '')
    + '<form class="k-comp" id="ncform"><label for="ncmsg" class="k-sr">رسالة</label><textarea id="ncmsg" rows="1" maxlength="1000" placeholder="' + ph + '" dir="auto"></textarea><button type="submit" class="k-send" aria-label="إرسال" disabled>' + ki('send', 20) + '</button></form>';
  var fm = f.querySelector('form'), ta = f.querySelector('textarea'), sd = f.querySelector('.k-send');
  if (r._draft) { ta.value = r._draft; sd.disabled = !ta.value.trim(); }
  fm.onsubmit = function (e) { e.preventDefault(); var v = ta.value.trim(); if (!v) return; r._draft = ''; ta.value = ''; sd.disabled = true; ta.style.height = ''; kSend(v, aiOnly); };
  ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (fm.requestSubmit) fm.requestSubmit(); else fm.onsubmit(e); } });
  ta.addEventListener('input', function () { r._draft = ta.value; sd.disabled = !ta.value.trim(); ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; });
  b.scrollTop = b.scrollHeight;
}
function kThink() { return '<div class="k-ai think"><div class="h"><span class="k-aib">' + ki('sparkle', 15, 2.2) + '</span><b>Nutrition AI</b></div><span class="k-dots"><i></i><i></i><i></i> بيقرا الصفحة ويرد…</span></div>'; }
function kSend(v, aiOnly) {                                             // «@AI …» أو تبويب Nutrition AI ⇐ السؤال يروح للمساعد والرد كارت للكل
  var r = NR, m = /^@\s?ai\b[\s:،,]*/i.exec(v), ask = aiOnly || !!m, q = m ? v.slice(m[0].length).trim() : v;
  if (ask && r.room.perms.ai) {
    if (aiOnly && r.aiTool && r.aiTool !== 'ask') return kAiTool(r.aiTool, q);
    if (q.length < 2) return ncToast('اكتب سؤالك بعد @AI', 'err');
    ncSend({ t: 'chat', text: m ? v : '@AI ' + q, ref: r.ref || null }); return ncAiAsk(q);
  }
  ncSend({ t: 'chat', text: v, ref: r.ref || null }); r.ref = null; var c = NCX.root.querySelector('.k-refc'); if (c) c.remove();
}
function kAiTool(t, input) {
  var r = NR, st = r.ai || (r.ai = { tool: 'ask', level: 'int', res: null, busy: 0, err: '' }); if (ncAiReady()) return ncToast('Nutrition AI مش متاح هنا دلوقتي', 'err'); if (st.busy) return ncToast('Nutrition AI لسه بيرد على اللي قبله', '');
  if ((t === 'board' || t === 'debate') && input == null) { r.aiTool = t; ncSideUi(); var ta = NCX.root.querySelector('#ncmsg'); if (ta) ta.focus(); return; }
  r.aiTool = ''; st.tool = t; st.input = input || ''; st.err = ''; st.auto = 1; if (r.ref) r.aiCtx = { p: r.ref.p, q: r.ref.q }; ncAiRun();
  if (!st.busy) { st.auto = 0; if (st.err) { ncToast(st.err, 'err'); st.err = ''; } } ncSideUi();
}
function ncMsgHtml(c) {
  var r = NR;
  if (c.sys) return '<div class="k-sys">' + ncEsc(ncFirst(c.name)) + (c.sys === 'back' ? ' رجّع لـ ص ' : ' قلّب لـ ص ') + ncAr(c.p || '') + '</div>';
  if (c.ai) return '<div class="k-ai" data-id="' + c.id + '"><div class="h"><span class="k-aib">' + ki('sparkle', 15, 2.2) + '</span><b>Nutrition AI</b>' + (c.ref && c.ref.p ? '<span class="k-pg">من ص ' + ncAr(c.ref.p) + '</span>' : '') + '</div><p dir="auto">' + ncEsc(kNoEmo(c.text)) + '</p>'
    + (c.ref && c.ref.q ? '<div class="q" dir="ltr">“' + ncEsc(c.ref.q.slice(0, 160)) + (c.ref.q.length > 160 ? '…' : '') + '”</div>' : '')
    + '<div class="a">' + (c.ref && c.ref.p ? '<button type="button" data-nc="kAiGo" data-v="' + c.id + '">ودّيني للسطر</button>' : '') + '<button type="button" data-nc="kAiKeep" data-v="' + c.id + '">حطها في الملاحظات</button></div></div>';
  var me = c.by === r.me.id, m = kmc(c.color);
  return '<div class="k-msg' + (me ? ' me' : '') + '">' + (me ? '' : '<b style="color:' + m.c + '">' + ncEsc(c.name) + '</b>')
    + (c.ref && c.ref.q ? '<button type="button" class="k-mref" data-nc="goto" data-v="' + c.ref.p + '"><span dir="ltr">“' + ncEsc(c.ref.q.slice(0, 120)) + '”</span><small>ص ' + ncAr(c.ref.p) + '</small></button>' : '')
    + '<div class="t" dir="auto">' + ncEsc(c.text) + '</div></div>';
}
function ncChatAdd(c) {
  var r = NR, mob = kMob(), vis = mob ? r.kv === 'chat' : r.side === 'chat' || r.side === 'ai';
  if (!vis) { if (c.by !== r.me.id && !c.sys && mob) { var hd = NCX.root.querySelector('.ntoasts'); if (hd && !hd.children.length) ncToast((c.ai ? 'Nutrition AI' : ncFirst(c.name)) + ': ' + String(c.text).slice(0, 60), '', ['افتح الشات', function () { NCA.kv('chat'); }]); } return; }
  if (r.side === 'ai' && !c.ai) { ncDockOn(); return; }
  r.unread = 0; ncDockOn(); ncTabsUi(); var b = NCX.root.querySelector('#ncsb'); if (!b) return; var em = b.querySelector('.k-empty'); if (em) em.remove(); var th = b.querySelector('.k-ai.think'); if (th) th.remove();
  var near = b.scrollHeight - b.scrollTop - b.clientHeight < 90; b.insertAdjacentHTML('beforeend', ncMsgHtml(c)); if (r.ai && r.ai.busy && r.ai.auto) b.insertAdjacentHTML('beforeend', kThink()); if (near || c.by === r.me.id) b.scrollTop = b.scrollHeight;
}
function ncAiText(a) {                                                 // نص رد المساعد في الشات (من غير إيموجي، والاقتباس في كارت تحت)
  var k = a._k;
  if (k === 'ask') return (a.answer || '') + (a.quote ? '' : '\nالصفحة مافيهاش إجابة صريحة على السؤال ده.') + (a.beyond ? '\nمعرفة عامة — محتاجة تحقق: ' + a.beyond : '');
  if (k === 'explain') return a.explain + (a.points && a.points.length ? '\n• ' + a.points.join('\n• ') : '');
  if (k === 'questions') return a.qs.map(function (q, i) { return ncAr(i + 1) + ') ' + q.q; }).join('\n');
  if (k === 'debate') return 'مناظرة: ' + a.claim + '\nمع: ' + a.pro.map(function (x) { return x.p; }).join(' | ') + '\nضد: ' + a.con.map(function (x) { return x.p; }).join(' | ');
  if (k === 'board') return 'رسمت على السبورة: ' + (a.title || 'مخطط') + ' (' + ncAr(a.nodes.length) + ' عناصر)';
  if (k === 'notes') return '• ' + a.summary.concat(a.todo).join('\n• ');
  return '';
}
// ---------- الملاحظات: فلتر بالأعضاء + كروت (تظليل، ملاحظة، رد AI، رسمة سبورة، سؤال) + تصدير ملخص القعدة
function kNoteItems() {
  var r = NR, out = [];
  Object.keys(r.hls).forEach(function (k) { var h = r.hls[k]; if (h.k === 'mark') return; out.push({ id: h.id, hl: 1, kind: h.k === 'note' || h.txt ? 'ملاحظة' : 'تظليل', name: h.name, color: h.color, p: h.p, txt: h.k === 'note' || h.txt ? h.txt : h.q, q: h.k === 'note' || h.txt ? h.q : '', ltr: !(h.k === 'note' || h.txt), ts: h.ts, by: h.by, rep: h.rep }); });
  r.notes.forEach(function (n) { if (n.k === 'tr') return; var ai = n.k === 'ai'; out.push({ id: n.id, kind: ai ? (n.ai ? 'ملخص القعدة' : 'اتحفظت من الشات') : { q: 'سؤال', todo: 'مهمة', board: 'رسمة من السبورة' }[n.k] || 'ملاحظة', name: ai ? 'Nutrition AI' : n.name, color: ai ? '#3DDC97' : n.color, ai: ai, p: n.p, txt: n.ai ? ncAiText(n.ai) : n.txt, ts: n.ts, by: n.by, who: n.name }); });
  return out.sort(function (a, b) { return (a.p || 9999) - (b.p || 9999) || a.ts - b.ts; });
}
function kNotesUi(b, f) {
  var r = NR, all = kNoteItems(), flt = r.nf || '', L = all.filter(function (x) { return !flt || (flt === 'ai' ? x.ai : !x.ai && x.name === flt); }), names = {}, chips = '';
  kPeople().forEach(function (p) { names[p.name] = p.color; }); all.forEach(function (x) { if (!x.ai) names[x.name] = names[x.name] || x.color; });
  chips = '<button type="button" class="k-fc' + (!flt ? ' on' : '') + '" data-nc="kNf" data-v="">الكل • ' + ncAr(all.length) + '</button>' + Object.keys(names).map(function (n) { return '<button type="button" class="k-fc' + (flt === n ? ' on' : '') + '" data-nc="kNf" data-v="' + ncEsc(n) + '" style="' + kSt(names[n]) + '">' + ncEsc(ncFirst(n)) + '</button>'; }).join('')
    + (all.some(function (x) { return x.ai; }) ? '<button type="button" class="k-fc' + (flt === 'ai' ? ' on' : '') + '" data-nc="kNf" data-v="ai" style="' + kSt('#3DDC97') + '">Nutrition AI</button>' : '') + '<button type="button" class="k-fc add" data-nc="kNote">' + ki('plus', 14) + 'ملاحظة</button>';
  var mine = r.consent.indexOf(r.me.id) >= 0;
  b.innerHTML = '<div class="k-fcs" role="group" aria-label="فلتر بالأعضاء">' + chips + '</div><div class="k-nl">' + (L.length ? L.map(function (x) { var m = kmc(x.color);
    return '<button type="button" class="k-note" data-nc="kNoteAct" data-v="' + (x.hl ? 'h:' : 'n:') + x.id + '"><span class="h"><b style="color:' + m.c + '">' + ncEsc(ncFirst(x.name)) + ' • ' + x.kind + '</b>' + (x.p ? '<span>ص ' + ncAr(x.p) + '</span>' : '') + '</span><span class="t' + (x.ltr ? ' q' : '') + '" dir="' + (x.ltr ? 'ltr' : 'auto') + '">' + ncEsc(kNoEmo(x.txt)) + '</span>' + (x.q ? '<span class="qq" dir="ltr">“' + ncEsc(x.q.slice(0, 120)) + '”</span>' : '') + (x.rep && x.rep.length ? '<span class="rp">' + ncAr(x.rep.length) + ' رد</span>' : '') + '</button>'; }).join('')
    : '<div class="k-empty">' + ki('note', 28) + '<b>' + (flt ? 'مفيش حاجة من ' + ncEsc(flt === 'ai' ? 'Nutrition AI' : ncFirst(flt)) + ' لسه' : 'لسه مفيش ملاحظات') + '</b><span>ظلّل جملة في الكتاب، أو احفظ رد Nutrition AI، أو اكتب ملاحظة — كله بيتجمع هنا للكل.</span></div>')
    + '<details class="k-consent"' + (r._cons ? ' open' : '') + '><summary>الملاحظات الذكية بالموافقة' + (r.consent.length ? ' • ' + ncAr(r.consent.length) + ' موافقين' : '') + '</summary><p>كل واحد بيوافق على تفريغ صوته بنفسه، واللي ماوافقش مابيتفرّغش كلامه أبداً. التفريغ بيحصل في متصفحك' + (ncSrOk() ? ' (في Chrome بيمر بخدمة Google للتعرف على الكلام)' : ' — المتصفح ده مش بيدعمه؛ جرّب Chrome أو Edge') + '، والنص بيتحفظ في الغرفة بس.</p><div class="k-row2"><button type="button" class="k-sbtn' + (mine ? ' on' : '') + '" data-nc="consent">' + (mine ? 'اسحب موافقتي' : 'أوافق على تفريغ صوتي') + '</button>'
    + (r.room.perms.ai && !ncAiReady() ? '<button type="button" class="k-sbtn" data-nc="aiNotes">' + ki('sparkle', 14) + ' لخّص القعدة</button>' : '') + '</div></details></div>';
  var dt = b.querySelector('details'); if (dt) dt.addEventListener('toggle', function () { r._cons = dt.open; });
  f.innerHTML = '<button type="button" class="k-pri" data-nc="kExport">' + ki('download', 20) + 'صدّر ملخص القعدة PDF</button>';
}
function kNoteSheet(pre) {                                              // ملاحظة جديدة: على الجملة المحددة أو على الصفحة
  var r = NR, s = pre || (typeof NB !== 'undefined' && NB && NB.sel) || null;
  var d = kSheet('note', s ? 'ملاحظة على الجملة' : 'ملاحظة جديدة', (s ? '<blockquote dir="ltr">“' + ncEsc(s.q.slice(0, 200)) + '”</blockquote>' : '') + '<label for="nckn" class="k-lb">نوعها</label><div class="k-opts" id="nckk">' + (s ? '' : [['mine', 'ملاحظة'], ['q', 'سؤال'], ['todo', 'مهمة']].map(function (x, i) { return '<button type="button" class="k-opt' + (i ? '' : ' on') + '" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join('')) + '</div>'
    + '<textarea id="nckn" class="k-in" rows="3" maxlength="2000" placeholder="اكتب ملاحظتك…" dir="auto"></textarea>', '<button type="button" class="k-pri" id="nckgo">احفظ الملاحظة</button>');
  if (s) d.querySelector('.k-lb').remove();
  var k = 'mine'; [].forEach.call(d.querySelectorAll('.k-opt'), function (o) { o.onclick = function () { k = o.getAttribute('data-k'); [].forEach.call(d.querySelectorAll('.k-opt'), function (x) { x.classList.toggle('on', x === o); }); }; });
  var ta = d.querySelector('textarea'); ta.focus();
  d.querySelector('#nckgo').onclick = function () { var v = ta.value.trim(); if (!v) return ta.focus();
    if (s) ncSend({ t: 'hl', op: 'put', id: ncHlId(), v: { k: 'note', p: s.p, s: s.s, e: s.e, q: s.q, txt: v, col: kmc(r.me.color).hl } }); else ncSend({ t: 'note', k: k, v: { txt: v, p: r.mode === 'book' ? r.page : 0 } });
    d.remove(); if (typeof ncSelDone === 'function') ncSelDone(); ncToast('اتحفظت في الملاحظات للكل', 'ok'); };
}
function ncNoteForm(h, isNew) {                                         // تعليق على تظليل: النص + الردود (الكل يقدر يرد)
  var r = NR; if (isNew) return kNoteSheet({ p: h.p, s: h.s, e: h.e, q: h.q });
  var mine = h.by === r.me.id || r.me.host;
  var d = kSheet('hl', ncFirst(h.name) + ' • ' + (h.txt ? 'ملاحظة' : 'تظليل'), '<blockquote dir="ltr" style="' + kSt(h.color) + '">“' + ncEsc(h.q) + '”</blockquote>' + (h.txt ? '<p dir="auto" class="k-p">' + ncEsc(h.txt) + '</p>' : '')
    + (h.rep && h.rep.length ? '<div class="k-reps">' + h.rep.map(function (x) { return '<p dir="auto"><b style="color:' + kmc(x.color).c + '">' + ncEsc(ncFirst(x.name)) + ':</b> ' + ncEsc(x.txt) + '</p>'; }).join('') + '</div>' : '')
    + '<label for="nckr" class="k-sr">رد</label><textarea id="nckr" class="k-in" rows="2" maxlength="600" placeholder="رد على ' + ncEsc(ncFirst(h.name)) + '…" dir="auto"></textarea>',
    '<button type="button" class="k-pri" id="nckgo">ابعت الرد</button>' + (mine ? '<button type="button" class="k-btn wide" id="nckdel">امسح ' + (h.txt ? 'الملاحظة' : 'التظليل') + '</button>' : ''));
  var ta = d.querySelector('textarea');
  d.querySelector('#nckgo').onclick = function () { var v = ta.value.trim(); if (!v) return ta.focus(); var n = Object.assign({}, h); n.rep = (h.rep || []).concat([{ name: r.me.name, txt: v, ts: Date.now(), color: r.me.color }]); ncSend({ t: 'hl', op: 'put', id: n.id, v: n }); d.remove(); };
  var de = d.querySelector('#nckdel'); if (de) de.onclick = function () { ncSend({ t: 'hl', op: 'del', id: h.id }); d.remove(); };
}
// ---------- تصدير ملخص القعدة (ر٧): صفحة طباعة ⇐ «حفظ كـ PDF» من المتصفح، من غير أي خدمة خارجية
function kExport() {
  var r = NR, R = r.room, items = kNoteItems(), chat = r.chat.filter(function (c) { return c.ai; }), P = kPeople(), now = new Date();
  var img = ''; try { if (typeof NBD !== 'undefined' && NBD && NBD.cv && Object.keys(r.els).length) img = NBD.cv.toDataURL('image/png'); } catch (e) { img = ''; }
  var boardTxt = Object.keys(r.els).map(function (k) { return r.els[k]; }).filter(function (e) { return e.txt && e.k !== 'arrow'; }).map(function (e) { return e.txt; }).slice(0, 40);
  var h = '<div class="k-print" dir="rtl"><h1>' + ncEsc(R.title) + '</h1><p class="m">Nutrition Coffee • ' + ncEsc(now.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })) + (R.book ? ' • ' + ncEsc(R.book) : '') + '</p>'
    + '<p class="m">الحاضرين: ' + P.map(function (p) { return ncEsc(p.name); }).join('، ') + '</p>' + (R.topic ? '<h2>هدف القعدة</h2><p>' + ncEsc(R.topic) + '</p>' : '')
    + '<h2>التظليلات والملاحظات (' + ncAr(items.length) + ')</h2>' + (items.length ? items.map(function (x) { var m = kmc(x.color); return '<div class="it" style="border-color:' + m.c + '"><b>' + ncEsc(x.name) + ' • ' + x.kind + (x.p ? ' • ص ' + ncAr(x.p) : '') + '</b><div dir="' + (x.ltr ? 'ltr' : 'auto') + '">' + ncEsc(kNoEmo(x.txt)) + '</div>' + (x.q ? '<div class="q" dir="ltr">“' + ncEsc(x.q) + '”</div>' : '') + (x.rep && x.rep.length ? x.rep.map(function (y) { return '<div class="rp">' + ncEsc(y.name) + ': ' + ncEsc(y.txt) + '</div>'; }).join('') : '') + '</div>'; }).join('') : '<p>مفيش تظليلات أو ملاحظات.</p>')
    + (chat.length ? '<h2>ردود Nutrition AI (' + ncAr(chat.length) + ')</h2>' + chat.map(function (c) { return '<div class="it" style="border-color:#3DDC97"><b>Nutrition AI' + (c.ref && c.ref.p ? ' • من ص ' + ncAr(c.ref.p) : '') + ' • طلبه ' + ncEsc(c.asker || '') + '</b><div dir="auto">' + ncEsc(kNoEmo(c.text)) + '</div>' + (c.ref && c.ref.q ? '<div class="q" dir="ltr">“' + ncEsc(c.ref.q) + '”</div>' : '') + '</div>'; }).join('') : '')
    + (img || boardTxt.length ? '<h2>السبورة</h2>' + (img ? '<img src="' + img + '" alt="السبورة المشتركة">' : '') + (boardTxt.length ? '<p>' + boardTxt.map(ncEsc).join(' • ') + '</p>' : '') : '')
    + '<p class="m">ردود Nutrition AI ناتج آلي من نص الصفحة؛ «معرفة عامة» محتاجة تحقق قبل الاعتماد عليها.</p></div>';
  var old = document.querySelector('.k-print'); if (old) old.remove(); document.body.insertAdjacentHTML('beforeend', h); document.documentElement.classList.add('k-printing');
  var done = function () { document.documentElement.classList.remove('k-printing'); var p = document.querySelector('.k-print'); if (p) p.remove(); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done); setTimeout(function () { window.print(); setTimeout(done, 1500); }, 60);
}
// ---------- الأوامر الجديدة والمعدّلة
Object.assign(NCA, {
  kv: function (v) { kKv(v); },
  side: function (v) { var r = NR; r.side = v || 'chat'; if (kMob()) return kKv(r.side === 'notes' ? 'notes' : 'chat'); ncSideUi(); if (r.side !== 'notes') { var t = NCX.root.querySelector('#ncmsg'); if (t) t.focus(); } },
  mode: function (v) { var r = NR; if (v !== 'board') v = 'book'; if ((r.me.host || r.state.presenter === r.me.id) && kHolder()) ncSend({ t: 'st', mode: v }); ncSetMode(v); },
  boardTg: function () { var r = NR, v = r.mode === 'board' ? 'book' : 'board'; if (kMob()) return kKv(v); NCA.mode(v); ncSideUi(); },
  leaveAsk: function () { kSheet('leave', 'تخرج من الغرفة؟', '<p class="k-p">التظليلات والملاحظات محفوظة، وتقدر ترجع تدخل في أي وقت والقعدة شغالة.</p>', '<button type="button" class="k-btn red wide" data-nc="leave">اخرج من الغرفة</button><button type="button" class="k-btn wide" data-x="1">خليني</button>'); },
  ppl: function () { kPplSheet(); },
  hand: function () { var r = NR; r.hand = !r.hand; ncSend({ t: 'pres', mic: r.micOn, hand: r.hand, mode: r.mode, page: r.page }); r.peers[r.me.id].hand = r.hand; ncDockUi(); ncPeopleUi(); ncToast(r.hand ? 'رفعت إيدك — المضيف هيشوفها' : 'نزّلت إيدك', r.hand ? 'ok' : ''); },
  follow: function () { var r = NR; r.bkFree = false; r.follow = true; if (r.mode !== 'book') kKv('book'); ncBookFollow(); kSyncUi(); },
  present: function (id) { var r = NR; ncSend({ t: 'st', presenter: r.state.presenter === id ? '' : id }); ncToast(r.state.presenter === id ? 'رجعت القراية للمضيف' : ncFirst(r.peers[id] ? r.peers[id].name : '') + ' هو اللي ماسك القراية دلوقتي', 'ok'); },
  goto: function (p) { kKv('book'); setTimeout(function () { ncBookGo(+p, 1); }, 60); },
  kAiGo: function (id) { var c = NR.chat.filter(function (x) { return x.id === id; })[0]; if (!c || !c.ref) return; kKv('book'); setTimeout(function () { kFlashQuote(c.ref.p, c.ref.q); }, 80); },
  kAiKeep: function (id, b) { var r = NR, c = r.chat.filter(function (x) { return x.id === id; })[0]; if (!c) return; ncSend({ t: 'note', k: 'ai', v: { txt: kNoEmo(c.text) + (c.ref && c.ref.q ? '\n“' + c.ref.q + '”' : ''), p: c.ref ? c.ref.p : r.page } }); if (b) { b.disabled = true; b.textContent = 'اتحفظت'; } ncToast('اتحفظت في الملاحظات للكل', 'ok'); },
  kAiTool: function (v) { kAiTool(v); },
  refClear: function () { NR.ref = null; NR.aiCtx = null; ncSideUi(); },
  kNf: function (v) { NR.nf = v || ''; ncSideUi(); },
  kNote: function () { kNoteSheet(); },
  kNoteAct: function (v) { var r = NR, id = v.slice(2);
    if (v.charAt(0) === 'h') { var h = r.hls[id]; if (!h) return; return NCA.gohl(id); }
    var n = r.notes.filter(function (x) { return x.id === id; })[0]; if (!n) return; var own = n.by === r.me.id || r.me.host;
    kSheet('nt', (n.k === 'ai' ? 'Nutrition AI' : ncFirst(n.name)) + (n.p ? ' • ص ' + ncAr(n.p) : ''), '<p class="k-p" dir="auto">' + ncEsc(kNoEmo(n.ai ? ncAiText(n.ai) : n.txt)).replace(/\n/g, '<br>') + '</p>', (n.p ? '<button type="button" class="k-pri" data-nc="goto" data-v="' + n.p + '" data-x="1">ودّيني للصفحة</button>' : '') + (own ? '<button type="button" class="k-btn wide" data-nc="noteDel" data-v="' + n.id + '" data-x="1">امسح</button>' : '')); },
  kExport: function () { kExport(); },
  kHl: function () { var r = NR; if (typeof NB !== 'undefined' && NB && NB.sel && getSelection && !getSelection().isCollapsed) return NCA.bkHl(); r.hlMode = !r.hlMode; ncDockOn(); if (r.hlMode) { if (r.mode !== 'book') kKv('book'); ncToast('حدد أي جملة في الكتاب وهتتظلل بلونك', 'ok'); } },
  keys: function () { kSheet('keys', 'اختصارات الكيبورد', '<div class="k-keys">' + [['M', 'افتح/اقفل الميك'], ['Shift H', 'ارفع/نزّل إيدك'], ['1 / 2', 'الكتاب / السبورة'], ['/', 'اكتب في الشات'], ['← →', 'قلّب الصفحة'], ['Esc', 'اقفل أي نافذة']].map(function (k) { return '<span>' + k[0].split(' ').map(function (x) { return '<kbd>' + x + '</kbd>'; }).join(' ') + '</span><span>' + k[1] + '</span>'; }).join('') + '</div>'); }
});
function ncEnded() { if (!NR) return; ncToast('المضيف أنهى القعدة', ''); var r = NR; ncRoomLeave(1); var el = NCX.root.querySelector('.nroom'); if (el) el.outerHTML = '<div class="nroom k-room k-end"><div class="k-empty">' + ki('book', 32) + '<b>القعدة خلصت</b><span>التظليلات والملاحظات اتحفظت، وتقدر ترجعلها لو المضيف فتح الغرفة تاني.</span><button type="button" class="k-pri" data-nc="home">' + (NCX.guest ? 'تمام' : 'رجوع للغرف') + '</button></div></div>'; return r; }
window.addEventListener('resize', function () { var r = NR; if (!r || NCX.view !== 'room' || !NCX.root.querySelector('#ncroom')) return; var mob = kMob(); if (mob !== r._mob) { r._mob = mob; if (mob) { r.kv = r.side === 'notes' ? 'notes' : r.mode; r.side = r.kv === 'notes' ? 'notes' : ''; } else r.side = r.side || 'chat'; kRoomAttr(); ncSideUi(); ncPeopleUi(); } });
// ================= الكتاب كنص (Reflow): من عناصر نص PDF.js ⇐ فقرات وعناوين بخط ١٦px على الموبايل و١٧ على الديسكتوب
// الإزاحة = مكان الحرف في NB.txt[p] (نفس نص طبقة PDF.js)، فالتظليلات القديمة والجديدة بتترسم في نفس المكان عند الكل.
function ncBookMount(view) {
  var r = NR; if (!r) return;
  if (NB && NB.view === view && view.querySelector('.k-reader')) { ncBookLayout(); return; }
  if (!NB || NB.room !== r.id) { if (NB && NB.doc) try { NB.doc.destroy(); } catch (e) { /* */ } NB = { room: r.id, doc: null, n: 0, cur: 1, txt: {}, img: {}, fl: {}, zoom: 1, two: false, dir: 'rtl', tok: 0, book: '' }; var last = ncLS('last'); if (last && last.id === r.id && last.page) NB.cur = last.page; if (!kHolder() && r.state.page) NB.cur = r.state.page; }
  NB.view = view; NB.fl = NB.fl || {};
  if (!r.room.hasBook) return kBookEmpty(view);
  view.innerHTML = '<div class="k-reader"><div class="k-paper" id="ncbw" data-p="' + NB.cur + '"><div class="k-txt" id="ncktxt" dir="ltr"><div class="k-load"><span class="k-dots"><i></i><i></i><i></i></span> بنفتح الكتاب…</div></div><div class="curs"></div>'
    + '<div class="k-pfoot">' + (r.room.perms.ai ? '<button type="button" class="k-aibar" data-nc="kAskLine"><span class="k-aib">' + ki('sparkle', 14, 2.2) + '</span><span class="t">اسأل Nutrition AI عن السطر ده</span>' + ki('chevron-left', 16, 2.2) + '</button>' : '')
    + '<div class="k-pf"><button type="button" class="k-pgn" data-nc="kPages" id="ncpgn">ص …</button><span id="ncsync"></span></div></div>'
    + '<div class="k-bkft d" dir="ltr"><span>' + ncEsc(r.room.book || '') + '</span><span id="ncpgl"></span></div></div></div>';
  ncBookLoad();
}
function kBookEmpty(view) {
  var r = NR; view.innerHTML = '<div class="k-reader"><div class="k-paper k-nobook"><div class="k-empty dark">' + ki('book', 32) + (r.me.host ? '<b>ارفع كتاب القعدة</b><span>ملف PDF لحد ١٥٠ ميجا. هيظهر للحاضرين بس، وكل تظليل وملاحظة هيتزامنوا لحظياً.</span><button type="button" class="k-pri" data-nc="bkUp">' + ki('upload', 20) + 'اختار ملف PDF</button>' : '<b>لسه مفيش كتاب</b><span>المضيف هيرفع الكتاب، وهيفتح هنا عندك تلقائياً.</span>') + '</div></div></div>';
}
function ncBookLayout() { if (!NB || !NB.doc || !NB.view) return; NB.isTwo = false; NB.cur = Math.max(1, Math.min(NB.n, NB.cur)); ncBookShow(); }
function ncBookVis() { return [NB.cur]; }
function ncBookShow() {
  if (!NB || !NB.view) return; var p = NB.cur, tok = ++NB.tok, pap = NB.view.querySelector('#ncbw'); if (!pap) return; pap.setAttribute('data-p', p);
  kFlowGet(p).then(function (bl) { if (tok !== NB.tok || !NB.view) return; kFlowPaint(p, 1); ncBookBar(); kFlowPrefetch(); });
  ncBookBar(); ncBookSelBind();
}
function kFlowGet(p) {
  if (NB.fl[p]) return Promise.resolve(NB.fl[p]);
  return NB.doc.getPage(p).then(function (pg) { return pg.getTextContent().then(function (tc) { NB.txt[p] = tc.items.map(function (it) { return it.str || ''; }).join(''); NB.fl[p] = kFlowBlocks(tc.items); return NB.fl[p]; }); });
}
function kFlowPrefetch() { [NB.cur + 1, NB.cur - 1].forEach(function (p) { if (p >= 1 && p <= NB.n && !NB.fl[p]) kFlowGet(p)['catch'](function () { /* */ }); }); }
function kMed(a) { if (!a.length) return 0; a = a.slice().sort(function (x, y) { return x - y; }); return a[Math.floor(a.length / 2)]; }
function kFlowBlocks(items) {                                          // سطور ⇐ فقرات: فجوة رأسية، تغيّر حجم الخط، سطر قصير بينتهي بنقطة، أو بداية نقطة/رقم
  var o = 0, lines = [], cur = null;
  items.forEach(function (it) {
    var s = it.str || '', tr = it.transform || [1, 0, 0, 1, 0, 0], fs = Math.sqrt(tr[2] * tr[2] + tr[3] * tr[3]) || it.height || 10, y = tr[5], x = tr[4], w = it.width || 0, vis = /\S/.test(s);
    if (!cur || (vis && cur.vis && Math.abs(y - cur.y) > Math.min(fs, cur.fs) * 0.55)) { cur = { y: y, fs: vis ? fs : 0, x0: x, x1: x + w, its: [], txt: '', vis: false }; lines.push(cur); }
    if (vis && !cur.vis) { cur.y = y; cur.x0 = x; }
    cur.its.push({ o: o, s: s }); cur.txt += s; if (vis) { cur.vis = true; cur.fs = Math.max(cur.fs, fs); cur.x0 = Math.min(cur.x0, x); cur.x1 = Math.max(cur.x1, x + w); }
    if (it.hasEOL) cur = null; o += s.length;
  });
  lines = lines.filter(function (l) { return l.vis; }); if (!lines.length) return [];
  var body = kMed(lines.map(function (l) { return Math.round(l.fs * 10) / 10; })), gaps = [], maxW = 0, i;
  for (i = 1; i < lines.length; i++) { var g = lines[i - 1].y - lines[i].y; if (g > 0 && Math.abs(lines[i].fs - body) < body * 0.12) gaps.push(g); }
  var gap = kMed(gaps) || body * 1.3; lines.forEach(function (l) { maxW = Math.max(maxW, l.x1 - l.x0); });
  var kind = function (l) { var t = l.txt.trim(); if (/^[\d٠-٩\s.|·•-]{1,8}$/.test(t)) return 'num'; if (l.fs >= body * 1.18) return 'h'; if (l.fs <= body * 0.92 && t.length < 70 && t === t.toUpperCase() && /[A-Z]/.test(t)) return 'cap'; if (l.fs <= body * 0.86) return 'sm'; return 'p'; };
  var out = [], b = null;
  lines.forEach(function (l, j) {
    var k = kind(l); if (k === 'num' && (j < 2 || j > lines.length - 3)) return;
    var prev = b && b.last, t = l.txt.trim(), brk = !b || b.k !== k || (k === 'p' && prev && ((prev.y - l.y) > gap * 1.45 || (prev.y - l.y) < -gap * 0.5 || ((prev.x1 - prev.x0) < maxW * 0.72 && /[.:!?؟؛)"”]$/.test(prev.txt.trim())) || /^([•▪◦●\-–]|\d+[.)]\s|[A-Za-z][.)]\s)/.test(t)));
    if (brk) { b = { k: k, lines: [] }; out.push(b); } b.lines.push(l); b.last = l;
  });
  return out.map(function (bl) {                                       // عناصر العرض: [إزاحة، نص، عدد حروف مخفية من الآخر]، وبين السطور مسافة أو وصلة شرطة
    var its = []; bl.lines.forEach(function (l, j) { var nx = bl.lines[j + 1], lt = l.its.filter(function (x) { return x.s.length; }); lt.forEach(function (x, q) { var drop = 0; if (q === lt.length - 1 && nx && /[A-Za-z]-$/.test(x.s) && /^[a-z]/.test(nx.txt.trim())) drop = 1; its.push({ o: x.o, s: x.s, d: drop, br: q === lt.length - 1 && nx && !drop && !/\s$/.test(x.s) }); }); });
    return { k: bl.k, its: its };
  });
}
function kAnchor(p, h) { var t = NB.txt[p] || ''; if (!h.q || t.slice(h.s, h.e) === h.q) return [h.s, h.e]; var n = function (x) { return x.replace(/\s+/g, ' '); }; if (n(t.slice(h.s, h.e)) === n(h.q)) return [h.s, h.e]; var i = t.indexOf(h.q); if (i >= 0) return [i, i + h.q.length]; var q = h.q.slice(0, 40); i = q.length > 8 ? t.indexOf(q) : -1; return i >= 0 ? [i, Math.min(t.length, i + h.q.length)] : [h.s, h.e]; }
function kFlowPaint(p, top) {
  var el = NB && NB.view && NB.view.querySelector('#ncktxt'); if (!el || p !== NB.cur) return; var r = NR, bl = NB.fl[p], st = el.scrollTop;
  var pap = NB.view.querySelector('#ncbw'); if (pap) pap.classList.toggle('img', !!NB.orig || !kHasText(p));
  if (NB.orig || !kHasText(p)) return kPageImg(p, el);
  var H = Object.keys(r.hls).map(function (k) { return r.hls[k]; }).filter(function (h) { return h.p === p && h.k !== 'mark'; }).map(function (h) { var se = kAnchor(p, h); return { h: h, s: se[0], e: se[1], m: kmc(h.color) }; }).sort(function (a, b) { return (a.h.ts || 0) - (b.h.ts || 0); });
  if (NB.flash && NB.flash.p === p && NB.flash.t > Date.now()) H.push({ h: { id: '_f', k: 'flash' }, s: NB.flash.s, e: NB.flash.e, m: kmc(r.me.color), fl: 1 });
  var chip = {}, notes = {}, html = '';
  bl.forEach(function (b, bi) {
    var inner = '', bs = b.its.length ? b.its[0].o : 0, be = b.its.length ? b.its[b.its.length - 1].o + b.its[b.its.length - 1].s.length : 0;
    b.its.forEach(function (it, ii) {
      var a = it.o, z = it.o + it.s.length - it.d, cuts = [a, z]; H.forEach(function (x) { if (x.e > a && x.s < z) { if (x.s > a) cuts.push(x.s); if (x.e < z) cuts.push(x.e); } }); cuts.sort(function (u, v) { return u - v; });
      var seg = '';
      for (var c = 0; c < cuts.length - 1; c++) { var u = cuts[c], v = cuts[c + 1]; if (v <= u) continue; var tx = ncEsc(it.s.slice(u - it.o, v - it.o)), cov = null; H.forEach(function (x) { if (x.s <= u && x.e >= v) cov = x; });
        if (!cov) { seg += b.k === 'cap' ? kCapTx(tx) : tx; continue; }
        if (cov.h.k === 'hl' && !chip[cov.h.id] && cov.h.name) { chip[cov.h.id] = 1; seg += '<span class="k-who" contenteditable="false" dir="rtl" style="' + kSt(cov.h.color) + '">' + ncEsc(cov.h.by === r.me.id ? 'انت' : ncFirst(cov.h.name)) + '</span>'; }
        seg += '<mark class="k-hl' + (cov.fl ? ' fl' : cov.h.k === 'note' || cov.h.txt ? ' nt' : '') + '" data-h="' + cov.h.id + '" style="' + kSt(cov.fl ? '#3DDC97' : cov.h.color) + '">' + tx + '</mark>'; }
      var nx = b.its[ii + 1], gap = null; if (it.br && nx) H.forEach(function (x) { if (x.s < z && x.e > nx.o) gap = x; });      // المسافة بين سطرين جوه نفس التظليل تتلوّن هي كمان
      inner += '<span data-o="' + it.o + '" data-e="' + z + '">' + seg + '</span>' + (it.br ? (gap ? '<mark class="k-hl' + (gap.fl ? ' fl' : gap.h.k === 'note' || gap.h.txt ? ' nt' : '') + '" style="' + kSt(gap.fl ? '#3DDC97' : gap.h.color) + '"> </mark>' : ' ') : '');
    });
    H.forEach(function (x) { if (!x.fl && (x.h.txt || (x.h.rep && x.h.rep.length)) && x.e > bs && x.e <= be + 1 && !notes[x.h.id]) { notes[x.h.id] = 1; b.nt = (b.nt || []).concat([x.h]); } });
    var tag = b.k === 'h' ? 'h2' : 'p'; html += '<' + tag + ' class="k-' + b.k + '" dir="auto">' + inner + '</' + tag + '>';
    (b.nt || []).forEach(function (h) { html += '<button type="button" class="k-stk" dir="rtl" data-nc="bkNote" data-v="' + h.id + '" style="' + kSt(h.color) + '"><b>' + ncEsc(ncFirst(h.name)) + ' • ملاحظة</b><span>' + ncEsc(h.txt || h.q) + '</span>' + (h.rep && h.rep.length ? '<small>' + ncAr(h.rep.length) + ' رد</small>' : '') + '</button>'; });
  });
  el.innerHTML = html || '<div class="k-empty dark small">الصفحة دي فاضية.</div>'; el.scrollTop = top ? 0 : st;
  if (NB.flash && NB.flash.p === p && NB.flash.t > Date.now()) { var f = el.querySelector('mark.fl'); if (f) f.scrollIntoView({ block: 'center', behavior: ncReduced() ? 'auto' : 'smooth' }); }
}
function kHasText(p) { return (NB.txt[p] || '').replace(/\s/g, '').length > 24; }
function kPageImg(p, el) {                                              // صفحة صورة (ممسوحة ضوئياً) أو «شكل الصفحة الأصلي»: نرسم الصفحة بعرض الكارت
  el.innerHTML = '<div class="k-load"><span class="k-dots"><i></i><i></i><i></i></span></div>'; var tok = NB.tok;
  NB.doc.getPage(p).then(function (pg) { if (tok !== NB.tok) return; var W = Math.max(280, el.clientWidth), s = W / pg.getViewport({ scale: 1 }).width, vp = pg.getViewport({ scale: s }), d = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas'); c.width = Math.floor(vp.width * d); c.height = Math.floor(vp.height * d); c.style.width = '100%';
    return pg.render({ canvasContext: c.getContext('2d'), viewport: vp, transform: d !== 1 ? [d, 0, 0, d, 0, 0] : null }).promise.then(function () { if (tok !== NB.tok) return; el.innerHTML = (NB.orig ? '' : '<p class="k-imgnote" dir="rtl">الصفحة دي صورة، مفيهاش نص يتكبّر أو يتظلل.</p>') + (NB.orig ? '<p class="k-imgnote" dir="rtl"><button type="button" data-nc="kOrig">ارجع للنص المكبّر</button></p>' : ''); el.appendChild(c); }); })['catch'](function () { /* */ });
}
function ncBookPaint(p) { if (NB && p === NB.cur && NB.fl[p]) kFlowPaint(p); }
function ncBookHls() { if (!NB || !NB.view) return; ncBookPaint(NB.cur); ncBookBar(); if (NR.side === 'notes') ncSideUi(); }
function ncBookBar() {
  if (!NB || !NB.view) return; var r = NR, g = NB.view.querySelector('#ncpgn'), l = NB.view.querySelector('#ncpgl'), t = 'ص ' + ncAr(NB.cur) + (NB.n ? ' من ' + ncAr(NB.n) : '');
  if (g) { g.textContent = t; g.setAttribute('aria-label', 'الصفحة ' + NB.cur + ' من ' + NB.n + ' — دوس لاختيار صفحة'); } if (l) l.textContent = 'p. ' + NB.cur;
  var pc = NCX.root.querySelector('#ncpctl'); if (pc) { var my = kmc(r.me.color);
    pc.innerHTML = '<button type="button" class="k-ib" data-nc="bkPrev" aria-label="الصفحة اللي فاتت"' + (NB.cur <= 1 ? ' disabled' : '') + '>' + ki('chevron-right', 20) + '</button><button type="button" class="k-pgt" data-nc="kPages">ص ' + ncAr(NB.cur) + ' <span>من ' + ncAr(NB.n || 0) + '</span></button><button type="button" class="k-ib pri" data-nc="bkNext" aria-label="الصفحة الجاية"' + (NB.cur >= NB.n ? ' disabled' : '') + '>' + ki('chevron-left', 20) + '</button><span class="k-vr"></span><span class="k-mut">لون تظليلك</span><span class="k-dot" style="background:' + my.c + '" title="لونك الثابت في الغرفة"></span>'; }
  kSyncUi(); kGoalUi();
}
function ncBookPeers() { kSyncUi(); }
function ncBookGo(p, user, noAnim) {
  if (!NB || !NB.doc) { if (NB) NB.cur = p; return; } p = Math.max(1, Math.min(NB.n, p | 0)); if (p === NB.cur) { ncBookBar(); return; }
  var fwd = p > NB.cur, pap = NB.view && NB.view.querySelector('#ncbw'); NB.cur = p; ncSelDone();
  if (pap && !noAnim && !ncReduced()) { pap.classList.remove('k-go-f', 'k-go-b'); void pap.offsetWidth; pap.classList.add(fwd ? 'k-go-f' : 'k-go-b'); }
  ncBookShow(); ncBookMoved(user);
}
function ncBookMoved(user) {                                            // غ١ + غ٢: ماسك القراية بيقلّب للكل (رسالة نظام + تراجع ٥ ثواني)، والباقي بيقرا لوحده
  var r = NR; r.page = NB.cur; ncSend({ t: 'pres', mic: r.micOn, hand: r.hand, mode: r.mode, page: r.page }); ncLS('last', { id: r.id, key: r.key, title: r.room.title, host: r.room.host, at: Date.now(), mode: 'book', page: r.page, pages: NB.n });
  if (!user) return kSyncUi();
  if (kHolder()) {
    if (r._turnFrom == null) r._turnFrom = r.state.page || 1; clearTimeout(r._turnT);
    r._turnT = setTimeout(function () { if (NR !== r) return; var from = r._turnFrom, to = NB.cur; r._turnFrom = null; if (to === from) return; ncSend({ t: 'st', page: to });
      ncToast('قلّبت للكل لـ ص ' + ncAr(to), 'ok', ['تراجع', function () { ncSend({ t: 'st', page: from, undo: 1 }); ncBookGo(from, 0); }], 5000); }, 700);
  } else if (!r.bkFree && NB.cur !== (r.state.page || NB.cur)) { r.bkFree = true; }
  else if (r.bkFree && NB.cur === r.state.page) r.bkFree = false;
  kSyncUi();
}
function ncBookStep(d) { if (!NB || !NB.doc) return; var t = NB.cur + d; if (t < 1 || t > NB.n) return ncToast(d > 0 ? 'دي آخر صفحة' : 'دي أول صفحة', ''); ncBookGo(t, 1); }
function ncBookFollow() { var r = NR; if (!NB || kHolder() || r.bkFree) return kSyncUi(); var p = r.state.page; if (!p) return kSyncUi(); if (r.mode === 'book' && NB.doc) ncBookGo(p, 0); else NB.cur = p; kSyncUi(); }
function ncBookFlash(id) { var h = NR.hls[id]; if (!h || !NB) return; var se = kAnchor(h.p, h); NB.flash = { p: h.p, s: se[0], e: se[1], t: Date.now() + 2500 }; if (NB.cur === h.p && NB.fl[h.p]) kFlowPaint(h.p); }
function kFlashQuote(p, q) {                                            // «ودّيني للسطر»: نقلب للصفحة ونلوّن الاقتباس ثانيتين
  var go = function () { kFlowGet(p).then(function () { var t = NB.txt[p] || '', n = function (x) { return x.replace(/[“”"«»…]/g, '').replace(/\s+/g, ' ').trim(); }, nq = n(q || '').slice(0, 60), i = -1;
    if (nq) { var flat = '', map = []; for (var k = 0; k < t.length; k++) { var ch = /\s/.test(t[k]) ? ' ' : t[k]; if (ch === ' ' && flat.slice(-1) === ' ') continue; flat += ch; map.push(k); } i = flat.indexOf(nq); if (i >= 0) { NB.flash = { p: p, s: map[i], e: map[Math.min(map.length - 1, i + nq.length - 1)] + 1, t: Date.now() + 2500 }; } }
    if (NB.cur !== p) ncBookGo(p, 1); else kFlowPaint(p); if (i < 0) ncToast('فتحنا ص ' + ncAr(p) + ' — الاقتباس مش ظاهر حرفياً في نصها', ''); }); };
  if (!NB || !NB.doc) { setTimeout(function () { if (NB && NB.doc) go(); }, 600); return; } go();
}
// ---------- التحديد ⇐ شريط: ظلّل (بلونك) • ملاحظة • اسأل Nutrition AI • للشات • نسخ
function ncBookSelBind() {
  var w = NB.view && NB.view.querySelector('#ncktxt'); if (!w || w._sb) return; w._sb = 1;
  var chk = function () { clearTimeout(NB.st); NB.st = setTimeout(ncBookSel, 220); }; w.addEventListener('pointerup', chk); w.addEventListener('keyup', chk);
  if (!NB.sc) { NB.sc = chk; document.addEventListener('selectionchange', function () { if (NB && NB.sc && NR && NR.mode === 'book') NB.sc(); }); }
  w.addEventListener('pointermove', ncBookCur);
  var tx = 0, ty = 0, tt = 0; w.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; tt = Date.now(); } }, { passive: true });
  w.addEventListener('touchend', function (e) { var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty, s = getSelection(); if (Date.now() - tt < 600 && Math.abs(dx) > 70 && Math.abs(dy) < 45 && (!s || s.isCollapsed)) ncBookStep((dx > 0) === (NB.dir === 'rtl') ? 1 : -1); }, { passive: true });
}
function kOff(node, off) {                                              // نقطة في الـ DOM ⇐ إزاحة الحرف في نص الصفحة (من غير شيبس الأسماء)
  var el = node.nodeType === 3 ? node.parentNode : node, sp = el && el.closest ? el.closest('[data-o]') : null;
  if (sp) { var rg = document.createRange(); rg.setStart(sp, 0); try { rg.setEnd(node, off); } catch (e) { return +sp.getAttribute('data-o'); } var fr = rg.cloneContents(); [].forEach.call(fr.querySelectorAll('.k-who'), function (c) { c.remove(); }); return Math.min(+sp.getAttribute('data-o') + fr.textContent.length, +sp.getAttribute('data-e')); }
  var host = node.nodeType === 3 ? node : node.childNodes[off] || null, prevE = function (n) { while (n) { if (n.nodeType === 1) { var q = n.matches && n.matches('[data-o]') ? n : n.querySelectorAll ? [].slice.call(n.querySelectorAll('[data-o]')).pop() : null; if (q) return +q.getAttribute('data-e'); } n = n.previousSibling; } return -1; };
  if (node.nodeType === 3) return prevE(node.previousSibling);
  var nx = host; while (nx) { if (nx.nodeType === 1) { var f = nx.matches('[data-o]') ? nx : nx.querySelector('[data-o]'); if (f) return +f.getAttribute('data-o'); } nx = nx.nextSibling; }
  return prevE(node.lastChild);
}
function ncBookSel() {
  if (!NB || !NB.view) return; var s = getSelection(), old = NB.view.querySelector('.k-selbar'), box = NB.view.querySelector('#ncktxt');
  if (!s || s.isCollapsed || !s.rangeCount) { if (old && !old.contains(document.activeElement)) old.remove(); return; }
  var rg = s.getRangeAt(0); if (!box || !box.contains(rg.commonAncestorContainer)) return;
  var a = kOff(rg.startContainer, rg.startOffset), e = kOff(rg.endContainer, rg.endOffset); if (a < 0 || e <= a) return;
  var fr = rg.cloneContents(); [].forEach.call(fr.querySelectorAll('.k-who'), function (w) { w.remove(); }); var txt = (fr.textContent || (NB.txt[NB.cur] || '').slice(a, e)).replace(/\s+/g, ' ').trim(); if (txt.length < 2) return;   // نص التحديد زي ما هو ظاهر (بالمسافات بين السطور)
  var r = NR, canNote = r.room.perms.note === 'all' || r.me.host; NB.sel = { p: NB.cur, s: a, e: e, q: txt.slice(0, 600) };
  if (r.hlMode && canNote) return NCA.bkHl();
  if (old) old.remove(); var d = document.createElement('div'); d.className = 'k-selbar'; d.setAttribute('role', 'toolbar'); d.setAttribute('aria-label', 'أدوات النص المحدد'); var my = kmc(r.me.color);
  d.innerHTML = (canNote ? '<button type="button" data-nc="bkHl"><i style="background:' + my.hl + ';border-color:' + my.c + '"></i>ظلّل</button><button type="button" data-nc="bkCom">' + ki('note', 16) + 'ملاحظة</button>' : '')
    + (r.room.perms.ai ? '<button type="button" class="ai" data-nc="bkAsk">' + ki('sparkle', 16) + 'اسأل Nutrition AI</button>' : '') + '<button type="button" data-nc="bkChat">' + ki('chat', 16) + 'للشات</button><button type="button" data-nc="bkCopy">نسخ</button>';
  var rd = NB.view.querySelector('.k-reader'); rd.appendChild(d); var b = rg.getBoundingClientRect(), wb = rd.getBoundingClientRect(), mob = kMob();
  var x = b.left + b.width / 2 - wb.left, y = mob ? b.bottom - wb.top + 12 : b.top - wb.top - d.offsetHeight - 10; if (y + d.offsetHeight > wb.height - 8) y = b.top - wb.top - d.offsetHeight - 10; if (y < 8) y = Math.min(wb.height - d.offsetHeight - 8, b.bottom - wb.top + 12);
  d.style.left = Math.max(8, Math.min(wb.width - d.offsetWidth - 8, x - d.offsetWidth / 2)) + 'px'; d.style.top = Math.max(8, y) + 'px';
}
function ncBookToc() {
  var d = kSheet('pages', 'الصفحات', '<div class="k-load"><span class="k-dots"><i></i><i></i><i></i></span></div>'); var bd = d.querySelector('.bd');
  var head = '<div class="k-pnav"><button type="button" class="k-ib" data-nc="bkPrev" aria-label="الصفحة اللي فاتت">' + ki('chevron-right', 20) + '</button><label for="ncpg" class="k-sr">رقم الصفحة</label><input id="ncpg" class="k-in" inputmode="numeric" value="' + ncAr(NB.cur) + '"><span class="k-mut">من ' + ncAr(NB.n) + '</span><button type="button" class="k-ib pri" data-nc="bkNext" aria-label="الصفحة الجاية">' + ki('chevron-left', 20) + '</button></div>'
    + '<button type="button" class="k-row" data-nc="kOrig">' + ki('page', 18) + (NB.orig ? 'ارجع للنص المكبّر' : 'شكل الصفحة الأصلي (صور وجداول)') + '</button>' + (NR.me.host ? '<button type="button" class="k-row" data-nc="bkUp">' + ki('upload', 18) + 'غيّر الكتاب</button>' : '');
  var bind = function () { var pg = d.querySelector('#ncpg'); if (pg) pg.addEventListener('change', function () { var v = parseInt(String(pg.value).replace(/[٠-٩]/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(x); }), 10); if (v) { ncBookGo(v, 1); d.remove(); } }); };
  bd.innerHTML = head + '<div class="k-load"><span class="k-dots"><i></i><i></i><i></i></span> بنقرا الفهرس…</div>'; bind();
  NB.doc.getOutline().then(function (o) { var out = [], walk = function (items, lv) { (items || []).forEach(function (it) { if (out.length < 300) { out.push({ t: it.title, lv: lv, dest: it.dest }); walk(it.items, lv + 1); } }); }; walk(o, 0);
    return Promise.all(out.map(function (x) { var dp = typeof x.dest === 'string' ? NB.doc.getDestination(x.dest) : Promise.resolve(x.dest); return dp.then(function (dd) { return dd && dd[0] ? NB.doc.getPageIndex(dd[0]).then(function (i) { x.p = i + 1; }) : null; })['catch'](function () { /* */ }); })).then(function () { return out.filter(function (x) { return x.p; }); });
  })['catch'](function () { return []; }).then(function (L) { if (!d.isConnected) return; var H = {}; Object.keys(NR.hls).forEach(function (k) { var p = NR.hls[k].p; H[p] = (H[p] || 0) + 1; });
    var h = L.length ? '<h3 class="k-h3">' + ki('list', 16) + 'الفهرس</h3>' + L.map(function (x) { return '<button type="button" class="k-row lv' + Math.min(2, x.lv) + (x.p === NB.cur ? ' on' : '') + '" data-nc="bkTo" data-v="' + x.p + '" data-x="1"><span>' + ncEsc(x.t) + '</span><small>' + ncAr(x.p) + '</small></button>'; }).join('') : '';
    var hp = Object.keys(H).sort(function (a, b) { return a - b; }); if (hp.length) h += '<h3 class="k-h3">' + ki('pencil', 16) + 'صفحات فيها تظليل</h3>' + hp.map(function (p) { return '<button type="button" class="k-row" data-nc="bkTo" data-v="' + p + '" data-x="1"><span>ص ' + ncAr(p) + '</span><small>' + ncAr(H[p]) + '</small></button>'; }).join('');
    bd.innerHTML = head + h; bind(); });
}
function ncCursor(x) {                                                  // مؤشر عضو: أيقونة cursor بلونه + اسمه، وبيختفي بعد ثانيتين
  if (x.t === 'sel' || x.c === 'board') { if (typeof ncBoardCursor === 'function') ncBoardCursor(x); return; }
  var r = NR, p = r.peers[x.id]; if (!p || !NB || !NB.view || x.p !== NB.cur) return; var host = NB.view.querySelector('#ncbw .curs'); if (!host) return; var m = kmc(p.color), old = host.querySelector('.k-cur[data-id="' + x.id + '"]');
  if (!old) { old = document.createElement('div'); old.className = 'k-cur'; old.setAttribute('data-id', x.id); old.innerHTML = '<span style="color:' + m.c + '">' + ki('cursor', 16, 2.2) + '</span><b style="background:' + m.c + ';color:' + m.on + '">' + ncEsc(ncFirst(p.name)) + '</b>'; host.appendChild(old); }
  old.style.transform = 'translate(' + (x.x * host.clientWidth) + 'px,' + (x.y * host.clientHeight) + 'px)'; clearTimeout(old._t); old.style.opacity = 1; old._t = setTimeout(function () { old.style.opacity = 0; }, 2000);
}
Object.assign(NCA, {
  bkPrev: function () { ncBookStep(-1); }, bkNext: function () { ncBookStep(1); }, bkToc: function () { ncBookToc(); }, kPages: function () { ncBookToc(); },
  bkTo: function (p) { ncBookGo(+p, 1); },
  bkHl: function () { var s = NB.sel; if (!s) return; ncSend({ t: 'hl', op: 'put', id: ncHlId(), v: { k: 'hl', p: s.p, s: s.s, e: s.e, q: s.q, col: kmc(NR.me.color).hl } }); ncSelDone(); },
  bkCom: function () { var s = NB.sel; if (!s) return; kNoteSheet(s); },
  bkAsk: function () { var s = NB.sel, r = NR; if (!s) return; r.aiCtx = { p: s.p, q: s.q, s: s.s, e: s.e }; r.ref = { p: s.p, q: s.q.slice(0, 200) }; r._draft = '@AI '; ncSelDone(); NCA.side(kMob() ? 'chat' : 'ai'); var t = NCX.root.querySelector('#ncmsg'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } },
  bkChat: function () { var s = NB.sel; if (!s) return; NR.ref = { p: s.p, q: s.q.slice(0, 200) }; ncSelDone(); NCA.side('chat'); var t = NCX.root.querySelector('#ncmsg'); if (t) t.focus(); },
  kAskLine: function () { var r = NR; if (NB && NB.sel && !getSelection().isCollapsed) return NCA.bkAsk(); r.ref = null; r.aiCtx = null; r._draft = '@AI '; NCA.side(kMob() ? 'chat' : 'ai'); ncToast('حدد جملة الأول عشان الرد يبقى عليها بالظبط — أو اسأل عن الصفحة كلها', ''); var t = NCX.root.querySelector('#ncmsg'); if (t) t.focus(); },
  kOrig: function () { NB.orig = !NB.orig; kSheetClose(); kFlowPaint(NB.cur, 1); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && NCX.root && NCX.root.querySelector('.k-sheet')) { kSheetClose(); e.stopPropagation(); } }, true);
function ncBookReload() { if (!NB) return; NB.doc = null; NB.book = ''; NB.cur = 1; NB.fl = {}; NB.txt = {}; if (NR && NR.mode === 'book') { var v = NB.view; NB.view = null; ncBookMount(v); } }
// ================= السبورة: بار الكيت (قلم، شكل، سهم، «ن») + ٣ ألوان (لونك الأول)
var KB_COLS = ['#3DDC97', '#F5B941', '#F27BB0', '#9B8CFF', '#5CC8FF'];
function kBoardBar() {
  var v = NCX.root.querySelector('#ncvboard'); if (!v || typeof NBD === 'undefined' || !NBD || !NBD.can) return; var my = kmc(NR.me.color).c, cols = [my].concat(KB_COLS.filter(function (c) { return c !== my; }).slice(0, 2));
  if (!NBD._kink) { NBD._kink = 1; NBD.ink = my; if (NBD.tool === 'sel' && kMob()) NBD.tool = 'pen'; }
  var b = v.querySelector('.k-bbar'); if (!b) { b = document.createElement('div'); b.className = 'k-bbar'; b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'أدوات السبورة'); v.appendChild(b); }
  b.innerHTML = [['pen', 'pencil', 'قلم'], ['rect', 'shape-rect', 'شكل'], ['arrow', 'arrow-diagonal', 'سهم'], ['text', '', 'نص']].map(function (t) { var on = NBD.tool === t[0]; return '<button type="button" class="k-tool' + (on ? ' on' : '') + '" data-nc="kTool" data-v="' + t[0] + '" aria-label="' + t[2] + '" aria-pressed="' + on + '">' + (t[1] ? ki(t[1], 20) : '<b>ن</b>') + '</button>'; }).join('')
    + '<span class="sp"></span>' + cols.map(function (c, i) { return '<button type="button" class="k-col' + (NBD.ink === c ? ' on' : '') + '" data-nc="kInk" data-v="' + c + '" style="--c:' + c + '" aria-label="اللون ' + ncAr(i + 1) + (i ? '' : ' (لونك)') + '" aria-pressed="' + (NBD.ink === c) + '"></button>'; }).join('');
}
function ncBoardToolUi() { if (!NBD) return; [].forEach.call(NBD.el.querySelectorAll('.ntools .nic'), function (b) { var on = b.getAttribute('data-v') === NBD.tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); if (NBD.view && NBD.view.querySelector('.k-bbar')) kBoardBar(); }
Object.assign(NCA, {
  kTool: function (t) { if (!NBD) return; ncBoardTool(NBD.tool === t ? 'sel' : t); },
  kInk: function (c) { if (!NBD) return; NBD.ink = c; if (NBD.sel.length && NCA.bdCol) NCA.bdCol(c); kBoardBar(); }
});
// ================= اللوبي: «قعدة مذاكرة معمولة للتغذية» + فلاتر + كروت الغرف + «اعمل غرفة جديدة»
var K_TF = [['', 'الكل'], ['book', 'كتاب'], ['journal', 'بحث'], ['case', 'حالة'], ['open', 'مفتوحة']];
function kWhen(ts) {
  var d = new Date(ts), n = new Date(), day = function (x) { return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); }, dd = Math.round((day(d) - day(n)) / 864e5), h = d.getHours(), m = d.getMinutes();
  var t = ncAr((h % 12) || 12) + (m ? ':' + ncAr(('0' + m).slice(-2)) : '') + (h < 12 ? ' ص' : ' م');
  return (dd === 0 ? 'النهارده ' : dd === 1 ? 'بكرة ' : dd > 1 && dd < 7 ? ['الحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'][d.getDay()] + ' ' : d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + ' ') + t;
}
function kSpk(r) { var s = r.spk; return Array.isArray(s) ? { s: s, p: s.map(function (n) { return { n: n, c: '#3DDC97' }; }), g: 0 } : s && typeof s === 'object' ? { s: s.s || [], p: s.p || [], g: s.g || 0 } : { s: [], p: [], g: 0 }; }
function ncHome() {
  NCX.view = 'home'; if (typeof ncRoomLeave === 'function') ncRoomLeave(1); NCX.root.className = 'k';
  NCX.root.innerHTML = '<div class="k-lobby"><div class="k-lh">' + (NCX.guest ? '' : '<button type="button" class="k-back" data-nc="close" aria-label="رجوع لزنها Pro">' + ki('chevron-right', 18, 2.2) + '</button>') + '<div><small>Nutrition Coffee</small><h1>قعدة مذاكرة معمولة للتغذية</h1><p>كتاب واحد، صوت، سبورة وشات في غرفة واحدة</p></div></div>'
    + '<div class="k-lbody" id="nchome">' + ncHomeBody(true) + '</div><div class="k-lfoot"><button type="button" class="k-pri big" data-nc="create">' + ki('plus', 20) + 'اعمل غرفة جديدة</button><button type="button" class="k-link" data-nc="link">عندي رابط دعوة</button></div></div><div class="ntoasts" aria-live="polite"></div>';
  var load = function () { if (document.hidden || (NCX.view !== 'home' && NCX.view !== 'create')) return; ncApi('GET', '/rooms').then(function (j) { NCX.rooms = j.rooms || []; NCX.err = ''; ncHomeRender(); }, function (e) { NCX.err = e.message; NCX.errCode = e.code; ncHomeRender(); }); };
  load(); clearInterval(NCX.poll); NCX.poll = setInterval(load, 15000);
}
function ncHomeBody(loading) {
  var R = NCX.rooms || [], now = Date.now(), tf = NCX.tf || '', F = function (r) { return !r.ended && (!tf || r.type === tf); };
  var live = R.filter(function (r) { return r.live && F(r); }).sort(function (a, b) { return b.n - a.n; }), soon = R.filter(function (r) { return !r.live && F(r) && r.starts > now - 600e3; }).sort(function (a, b) { return a.starts - b.starts; }), idle = R.filter(function (r) { return !r.live && F(r) && !(r.starts > now - 600e3); });
  var h = '<div class="k-fcs" role="group" aria-label="نوع القعدة">' + K_TF.map(function (t) { return '<button type="button" class="k-fc' + (tf === t[0] ? ' on' : '') + '" data-nc="kTf" data-v="' + t[0] + '" aria-pressed="' + (tf === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div><div class="k-cards">';
  if (loading) return h + '<div class="k-rc sk"></div><div class="k-rc sk"></div></div>';
  if (NCX.err) return h + '<div class="k-empty" role="alert">' + ki('close', 28) + '<b>' + (NCX.errCode === 'access' || NCX.errCode === 401 ? 'سجّل دخولك بحساب «زنها Pro» الأول' : NCX.errCode === 'off' ? 'الغرف لسه مش متفعّلة على الخادم' : 'مش قادرين نوصل للغرف') + '</b><span>' + ncEsc(NCX.err) + '</span><button type="button" class="k-btn" data-nc="home">جرّب تاني</button></div></div>';
  var meta = function (r) { return ncEsc(kTypeLb(r.type)) + (kAudLb(r.aud, r.priv) ? ' • ' + ncEsc(kAudLb(r.aud, r.priv)) : ''); };
  live.forEach(function (r, i) { var s = kSpk(r);
    if (!i) h += '<button type="button" class="k-rc live" data-nc="room" data-v="' + r.id + '"><span class="h"><span class="k-live">● مباشر</span><span class="m">' + meta(r) + '</span>' + (s.g ? '<span class="pg">ص ' + ncAr(s.g) + '</span>' : '') + '</span><b class="t">' + ncEsc(r.title) + '</b><span class="f"><span class="k-stack">' + s.p.slice(0, 4).map(function (p) { return '<span style="' + kSt(p.c) + '">' + ncEsc(kIni(p.n)) + '</span>'; }).join('') + '</span><span class="n">' + ncAr(r.n) + ' بيذاكروا دلوقتي</span><span class="go">ادخل</span></span></button>';
    else h += '<button type="button" class="k-rc" data-nc="room" data-v="' + r.id + '"><span class="h"><span class="m">' + meta(r) + '</span><span class="in">● ' + ncAr(r.n) + ' جوه</span></span><b class="t">' + ncEsc(r.title) + '</b><span class="s">' + ncEsc(r.book ? 'PDF • ' + r.book : r.host || '') + '</span></button>'; });
  soon.forEach(function (r) { h += '<button type="button" class="k-rc" data-nc="room" data-v="' + r.id + '"><span class="h"><span class="m">' + meta(r) + '</span><span class="when">' + kWhen(r.starts) + '</span></span><b class="t">' + ncEsc(r.title) + '</b><span class="s">' + ncEsc(r.host || '') + (r.dur ? ' • مدتها ' + ncAr(r.dur) + ' دقيقة' : '') + '</span></button>'; });
  idle.slice(0, 12).forEach(function (r) { h += '<button type="button" class="k-rc" data-nc="room" data-v="' + r.id + '"><span class="h"><span class="m">' + meta(r) + '</span><span class="idle">مفيش حد جوه</span></span><b class="t">' + ncEsc(r.title) + '</b><span class="s">' + ncEsc(r.book ? 'PDF • ' + r.book : r.host || '') + '</span></button>'; });
  if (!live.length && !soon.length && !idle.length) h += '<div class="k-empty">' + ki('book', 28) + '<b>' + (tf ? 'مفيش غرف «' + ncEsc(kTypeLb(tf)) + '» دلوقتي' : 'مفيش غرف لسه') + '</b><span>اعمل غرفة وابعت الرابط لزمايلك، وأول ما حد يدخل هتظهر هنا للكل.</span></div>';
  return h + '</div>';
}
// ================= غرفة جديدة: Bottom sheet (الاسم، النوع، مين يدخل، الكتاب، Nutrition AI) + «إعدادات أكتر» للموضوع والميعاد والصلاحيات
function ncCreate() {
  if (!NCX.root.querySelector('.k-lobby')) ncHome(); NCX.view = 'create'; var pre = /book/.test(location.hash) ? 'book' : 'book';
  NCX.cw = NCX.cw && !NCX.cw.done ? NCX.cw : { d: { type: pre, title: '', topic: '', aud: 'students', priv: 'public', comm: 'general', starts: 0, dur: 60, book: '', perms: { speak: 'all', draw: 'all', note: 'all', ai: true } }, file: null, rights: false, pages: 0 };
  ncStep();
}
function ncStep() {
  var W = NCX.cw, d = W.d, opt = function (k, v, lb, on) { return '<button type="button" class="k-opt' + (on ? ' on' : '') + '" data-nc="kCw" data-v="' + k + ':' + v + '" aria-pressed="' + !!on + '">' + lb + '</button>'; };
  var who = d.priv === 'invite' ? 'invite' : d.aud, dt = d.starts ? new Date(d.starts - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : '';
  var body = '<div class="k-f"><label for="ncT" class="k-lb">اسم الغرفة</label><input id="ncT" class="k-in big" maxlength="80" value="' + ncEsc(d.title) + '" placeholder="مثلاً: كراوس • فصل السكر"></div>'
    + '<div class="k-f"><span class="k-lb" id="nclt">النوع</span><div class="k-opts" role="group" aria-labelledby="nclt">' + [['book', 'كتاب'], ['journal', 'بحث'], ['case', 'حالة'], ['open', 'مفتوحة']].map(function (t) { return opt('type', t[0], t[1], d.type === t[0]); }).join('') + '</div></div>'
    + '<div class="k-f"><span class="k-lb" id="nclw">مين يدخل</span><div class="k-opts" role="group" aria-labelledby="nclw">' + [['students', 'طلبة'], ['pro', 'أخصائيين'], ['all', 'الكل'], ['invite', 'بدعوة بس']].map(function (t) { return opt('who', t[0], t[1], who === t[0]); }).join('') + '</div></div>'
    + '<div class="k-f"><span class="k-lb">' + (d.type === 'journal' ? 'الورقة' : 'الكتاب') + (d.type === 'book' || d.type === 'journal' ? '' : ' (اختياري)') + '</span><button type="button" class="k-book" id="ncdrop"><span class="pdf">PDF</span><span class="t"><b dir="auto">' + ncEsc(W.file ? W.file.name : 'اختار ملف PDF') + '</b><small>' + (W.file ? 'هيترفع مع الغرفة' + (W.pages ? ' • ' + ncAr(W.pages) + ' صفحة' : '') : 'لحد ١٥٠ ميجا • أو اسحبه هنا') + '</small></span>' + ki('upload', 20) + '</button><input type="file" id="ncF" accept="application/pdf,.pdf" hidden>'
    + (W.file ? '<label class="k-chk"><input type="checkbox" id="ncR"' + (W.rights ? ' checked' : '') + '> عندي حق مشاركة الملف ده مع الحاضرين لغرض الدراسة، وهيتشاف جوه الغرفة بس.</label>' : '') + '</div>'
    + '<div class="k-sw"><span><b>Nutrition AI في الغرفة</b><small>يجاوب من الصفحة اللي انتو عليها</small></span><button type="button" role="switch" aria-checked="' + !!d.perms.ai + '" aria-label="Nutrition AI في الغرفة" class="k-swb' + (d.perms.ai ? ' on' : '') + '" data-nc="kCw" data-v="ai:' + (d.perms.ai ? 0 : 1) + '"><i></i></button></div>'
    + '<details class="k-more"' + (W.more ? ' open' : '') + '><summary>إعدادات أكتر (الهدف، الميعاد، الصلاحيات)</summary>'
    + '<div class="k-f"><label for="ncP" class="k-lb">هدف القعدة (اختياري)</label><textarea id="ncP" class="k-in" rows="2" maxlength="300" placeholder="مثلاً: نخلّص مقاومة الإنسولين ونحل أسئلة آخر الفصل">' + ncEsc(d.topic) + '</textarea></div>'
    + '<div class="k-f"><span class="k-lb">المجال</span><div class="k-opts">' + Object.keys(NC_COMM).map(function (c) { return opt('comm', c, NC_COMM[c][0], d.comm === c); }).join('') + '</div></div>'
    + '<div class="k-f"><span class="k-lb">إمتى</span><div class="k-opts">' + opt('now', 1, 'دلوقتي', !d.starts) + opt('now', 0, 'بميعاد', !!d.starts) + '</div>' + (d.starts ? '<label for="ncW" class="k-sr">الميعاد</label><input class="k-in" type="datetime-local" id="ncW" value="' + dt + '">' : '') + '</div>'
    + '<div class="k-f"><span class="k-lb">المدة</span><div class="k-opts">' + [30, 60, 90, 120].map(function (m) { return opt('dur', m, ncAr(m) + ' دقيقة', d.dur === m); }).join('') + '</div></div>'
    + [['speak', 'الكلام', 'بإذن'], ['draw', 'الرسم على السبورة', 'المضيف بس'], ['note', 'التظليل والملاحظات', 'المضيف بس']].map(function (p) { return '<div class="k-f"><span class="k-lb">' + p[1] + '</span><div class="k-opts">' + opt('perm', p[0] + '.all', 'الكل', d.perms[p[0]] === 'all') + opt('perm', p[0] + '.host', p[2], d.perms[p[0]] === 'host') + '</div></div>'; }).join('') + '</details>';
  var sh = kSheet('new', 'غرفة جديدة', body, '<button type="button" class="k-pri big" data-nc="kGo" id="ncGoBtn">افتح الغرفة</button>'); sh.classList.add('k-newroom');
  sh.onclick = function (e) { if (e.target === sh || e.target.closest('[data-x]')) { e.stopPropagation(); NCX.cw = null; ncGo('#nc'); } };
  var q = function (s) { return sh.querySelector(s); }; [['#ncT', 'title'], ['#ncP', 'topic']].forEach(function (p) { var e = q(p[0]); if (e) e.addEventListener('input', function () { d[p[1]] = e.value; }); });
  var w = q('#ncW'); if (w) w.addEventListener('change', function () { var t = new Date(w.value).getTime(); if (t) d.starts = t; });
  var rr = q('#ncR'); if (rr) rr.addEventListener('change', function () { W.rights = rr.checked; });
  var mo = q('details'); mo.addEventListener('toggle', function () { W.more = mo.open; });
  var dr = q('#ncdrop'), fi = q('#ncF'), pick = function (f) { if (!f) return; if (f.type !== 'application/pdf' && !/\.pdf$/i.test(f.name)) return ncToast('الملف لازم يكون PDF', 'err'); if (f.size > NC_BOOK_MAX) return ncToast(ncBookBig(), 'err'); W.file = f; W.pages = 0; W.rights = false; if (!d.book) d.book = f.name.replace(/\.pdf$/i, '').slice(0, 120); ncStep(); kPdfPages(f); };
  dr.addEventListener('click', function () { fi.click(); }); fi.addEventListener('change', function () { pick(fi.files[0]); });
  dr.addEventListener('dragover', function (e) { e.preventDefault(); dr.classList.add('over'); }); dr.addEventListener('dragleave', function () { dr.classList.remove('over'); }); dr.addEventListener('drop', function (e) { e.preventDefault(); dr.classList.remove('over'); pick(e.dataTransfer.files[0]); });
  if (!d.title) { var t = q('#ncT'); if (t && innerWidth > 700) t.focus(); }
}
function kPdfPages(f) {                                                 // عدد الصفحات قبل الرفع (محلياً بـ PDF.js، من غير ما الملف يخرج)
  var W = NCX.cw, V = ncVendor(); ncScript(V + 'pdf.min.js', function () { return !!window.pdfjsLib; }).then(function () { pdfjsLib.GlobalWorkerOptions.workerSrc = V + 'pdf.worker.min.js'; return f.arrayBuffer(); }).then(function (buf) { return pdfjsLib.getDocument({ data: buf, isEvalSupported: false }).promise; })
    .then(function (doc) { if (NCX.cw === W && W.file === f) { W.pages = doc.numPages; ncStep(); } try { doc.destroy(); } catch (e) { /* */ } })['catch'](function () { /* العدد اختياري */ });
}
Object.assign(NCA, {
  kTf: function (v) { NCX.tf = v || ''; ncHomeRender(); },
  kCw: function (v) { var d = NCX.cw.d, i = v.indexOf(':'), k = v.slice(0, i), x = v.slice(i + 1);
    if (k === 'type') d.type = x; else if (k === 'who') { if (x === 'invite') { d.priv = 'invite'; d.aud = 'all'; } else { d.priv = 'public'; d.aud = x; } } else if (k === 'ai') d.perms.ai = x === '1'; else if (k === 'comm') d.comm = x; else if (k === 'dur') d.dur = +x;
    else if (k === 'now') d.starts = x === '1' ? 0 : (d.starts || (Math.ceil(Date.now() / 1800e3) * 1800e3 + 3600e3)); else if (k === 'perm') { var p = x.split('.'); d.perms[p[0]] = p[1]; }
    var sc = NCX.root.querySelector('.k-sheet .bd'), y = sc ? sc.scrollTop : 0; ncStep(); sc = NCX.root.querySelector('.k-sheet .bd'); if (sc) sc.scrollTop = y; },
  kGo: function (v, btn) {
    var W = NCX.cw, d = W.d; if (d.title.trim().length < 3) { var t = NCX.root.querySelector('#ncT'); if (t) t.focus(); return ncToast('اكتب اسم للغرفة الأول (٣ حروف على الأقل)', 'err'); }
    if (W.file && !W.rights) return ncToast('أكّد إن عندك حق مشاركة الملف', 'err');
    btn.disabled = true; btn.innerHTML = '<span class="k-dots"><i></i><i></i><i></i></span> بنجهّز الغرفة…';
    ncApi('POST', '/rooms', d).then(function (j) {
      var go = function () { W.done = 1; NCX.cw = null; var c = ncLS('comms') || {}; c[d.comm] = (c[d.comm] || 0) + 1; ncLS('comms', c); ncGo('#nc/r/' + j.id + (j.key ? '?k=' + j.key : '')); };
      if (!W.file) return go();
      return ncBookSend(j.id, W.file, d.book || W.file.name, function (p) { btn.textContent = 'بنرفع الكتاب ' + ncAr(Math.round(p * 100)) + '٪'; }).then(go, function (e) { ncToast('الغرفة اتعملت بس الكتاب مارفعش: ' + e.message + '. تقدر ترفعه من جوه الغرفة.', 'err'); go(); });
    }, function (e) { btn.disabled = false; btn.textContent = 'افتح الغرفة'; ncToast(e.message, 'err'); });
  }
});

// ---------- مؤشرات الكتاب وشريط التحديد بأسماء الكيت (من غير ما نلمس قواعد nc.css القديمة)
function ncBookCur(e) {
  var t = Date.now(); if (!NB || t - (NB.ct || 0) < 60) return; NB.ct = t; var pg = e.target.closest && e.target.closest('.k-paper[data-p]'); if (!pg) return; var b = pg.getBoundingClientRect();
  ncSend({ t: 'cur', c: 'book', p: +pg.getAttribute('data-p'), x: Math.round((e.clientX - b.left) / b.width * 1000) / 1000, y: Math.round((e.clientY - b.top) / b.height * 1000) / 1000 });
}
function ncSelDone() { var d = NB && NB.view && NB.view.querySelector('.k-selbar'); if (d) d.remove(); try { getSelection().removeAllRanges(); } catch (e) { /* */ } }
function ncCursorGone(id) { [].forEach.call(document.querySelectorAll('#nc .ncur[data-id="' + id + '"],#nc .k-cur[data-id="' + id + '"]'), function (c) { c.remove(); }); if (typeof ncBoardCursor === 'function') ncBoardCursor({ t: 'gone', id: id }); }
function kCapTx(t) {                                                    // «C H A P T E R 4» في الـ PDF (حروف متباعدة) → «CHAPTER 4»؛ التباعد بيرجع من الـ CSS
  var w = t.split(' '), o = [], cur = ''; if (w.filter(function (x) { return x.length === 1; }).length < w.length * 0.6) return t;
  w.forEach(function (x) { if (x.length === 1 && /[A-Za-z\u00C0-\u024F]/.test(x)) cur += x; else { if (cur) o.push(cur); cur = ''; if (x) o.push(x); } }); if (cur) o.push(cur); return o.join(' ');
}
