// ================= 2.60 Nutrition Coffee — النواة: الأيقونات والخادم والصالون (الرئيسية) وإنشاء الغرفة (ES5، بلا مكتبات)
// يفتح كطبقة كاملة فوق غلاف «زنها Pro» (#nc)، ويقرأ رابط الدعوة من العنوان (#nc/r/<id>?k=…). الغرفة نفسها في nc_room.js.
var NCX = { st: null, root: null, poll: 0, rooms: [], me: null, comm: '', view: 'home', cw: null };
var NC_COMM = { clinical: ['التغذية العلاجية', '#287E91'], sports: ['التغذية الرياضية', '#2F9E6E'], pediatric: ['الأطفال والأمومة', '#D9A13B'], weight: ['السمنة والتمثيل الغذائي', '#E0785A'], research: ['نادي الأبحاث', '#7B6CD9'], community: ['الصحة العامة', '#3E7CC9'], general: ['قعدة مفتوحة', '#7A5440'] };
var NC_TYPES = { book: ['قراءة كتاب', 'فصل من كتاب نقرأه ونظلله سوا، والكل يشوف نفس الصفحة.'], journal: ['نادي الأبحاث', 'ورقة علمية: المنهج والنتائج والحدود، ونقاش هادي.'], case: ['حالة إكلينيكية', 'حالة مجهّلة نبني خطتها على السبورة خطوة خطوة.'], open: ['قعدة مفتوحة', 'سؤال أو موضوع، والسبورة جاهزة لأي فكرة.'] };
var NC_AUD = { all: 'كل المهتمين', pro: 'أخصائيين ممارسين', students: 'طلبة وحديثو تخرج' };
// أيقونات ثنائية الطبقة (تعبئة خفيفة + خط) بدل الأيقونات الخطية وحدها
var NCI = {
  cup: '<path class="f1" d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path class="s" d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3M4 21h14"/>',
  book: '<path class="f1" d="M3 5.5C5.5 4 8.5 4 12 6v14c-3.5-2-6.5-2-9-.5z"/><path class="s" d="M12 6C8.5 4 5.5 4 3 5.5v14c2.5-1.5 5.5-1.5 9 .5 3.5-2 6.5-2 9-.5v-14C18.5 4 15.5 4 12 6zm0 0v14"/>',
  board: '<rect class="f1" x="3" y="4" width="18" height="13" rx="2"/><path class="s" d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8 21l4-4 4 4M7 13l3-3 2 2 4-4"/>',
  sheet: '<path class="f1" d="M6 3h8l4 4v14H6z"/><path class="s" d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4"/>',
  mic: '<rect class="f1" x="9" y="3" width="6" height="11" rx="3"/><path class="s" d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  micoff: '<path class="s" d="M9 9v2a3 3 0 0 0 5.1 2.1M15 10V6a3 3 0 0 0-5.7-1.3M5.5 11a6.5 6.5 0 0 0 10.6 5M18.5 11a6.4 6.4 0 0 1-.4 2.2M12 17.5V21M4 4l16 16"/>',
  hand: '<path class="f1" d="M7 12V7a1.5 1.5 0 0 1 3 0V5a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v6.5c0 4-2.5 7.5-6.5 7.5-2.5 0-4-1.5-5.3-3.6L3.7 13a1.4 1.4 0 0 1 2.3-1.5L7 13"/><path class="s" d="M7 13V7a1.5 1.5 0 0 1 3 0v4m0-6a1.5 1.5 0 0 1 3 0v6m0-5a1.5 1.5 0 0 1 3 0v6.5c0 4-2.5 7.5-6.5 7.5-2.5 0-4-1.5-5.3-3.6L3.7 13a1.4 1.4 0 0 1 2.3-1.5L7 13"/>',
  smile: '<circle class="f1" cx="12" cy="12" r="9"/><path class="s" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM8.5 14a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  chat: '<path class="f1" d="M4 5h16v11H9l-5 4z"/><path class="s" d="M4 5h16v11H9l-5 4zM8 9.5h8M8 12.5h5"/>',
  notes: '<path class="f1" d="M5 4h14v16H5z"/><path class="s" d="M5 4h14v16H5zM9 8h6M9 12h6M9 16h3"/>',
  spark: '<path class="f1" d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path class="s" d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 1.8L21.5 18.5l-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
  users: '<circle class="f1" cx="9" cy="8" r="3.5"/><path class="s" d="M9 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.8a3.3 3.3 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2"/>',
  plus: '<path class="s" d="M12 5v14M5 12h14"/>',
  x: '<path class="s" d="M6 6l12 12M18 6L6 18"/>',
  back: '<path class="s" d="M10 5l7 7-7 7M17 12H4"/>',
  next: '<path class="s" d="M14 5l-7 7 7 7"/>',
  prev: '<path class="s" d="M10 5l7 7-7 7"/>',
  link: '<path class="s" d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  door: '<path class="f1" d="M5 3h10v18H5z"/><path class="s" d="M5 3h10v18H5zM15 12h6M18 9l3 3-3 3M11 12h.01"/>',
  cal: '<rect class="f1" x="3" y="5" width="18" height="16" rx="2"/><path class="s" d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M8 3v4M16 3v4"/>',
  lock: '<rect class="f1" x="5" y="10" width="14" height="11" rx="2"/><path class="s" d="M5 12a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM8 10V7a4 4 0 0 1 8 0v3"/>',
  globe: '<circle class="f1" cx="12" cy="12" r="9"/><path class="s" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z"/>',
  upload: '<path class="f1" d="M5 15h14v5H5z"/><path class="s" d="M12 15V4M7 9l5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  toc: '<path class="s" d="M4 6h.01M8 6h12M4 12h.01M8 12h12M4 18h.01M8 18h12"/>',
  mark: '<path class="f1" d="M6 3h12v18l-6-4-6 4z"/><path class="s" d="M6 3h12v18l-6-4-6 4z"/>',
  hl: '<path class="f1" d="M4 20h7l9-9-5-5-9 9z"/><path class="s" d="M15 6l5 5M4 20h7l9-9-5-5-9 9zM4 20l2-6"/>',
  note: '<path class="f1" d="M4 4h16v12l-4 4H4z"/><path class="s" d="M4 4h16v12l-4 4H4zM16 20v-4h4"/>',
  copy: '<rect class="f1" x="8" y="8" width="12" height="12" rx="2"/><path class="s" d="M8 10a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2zM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  follow: '<circle class="f1" cx="12" cy="12" r="3"/><path class="s" d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>',
  sel: '<path class="f1" d="M5 3l14 7-6 2-2 6z"/><path class="s" d="M5 3l14 7-6 2-2 6z"/>',
  pan: '<path class="s" d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-7.5a1.5 1.5 0 0 1 3 0V12m0-5.5a1.5 1.5 0 0 1 3 0V14c0 3.5-2.5 7-6.5 7S5 18 4 15.5l-1-3a1.5 1.5 0 0 1 2.7-1.3L8 14"/>',
  pen: '<path class="f1" d="M15 4l5 5-11 11H4v-5z"/><path class="s" d="M15 4l5 5-11 11H4v-5zM13 6l5 5"/>',
  sticky: '<path class="f1" d="M4 4h16v11l-5 5H4z"/><path class="s" d="M4 4h16v11l-5 5H4zM15 20v-5h5"/>',
  rect: '<rect class="f1" x="4" y="5" width="16" height="14" rx="2"/><rect class="s" x="4" y="5" width="16" height="14" rx="2"/>',
  ellipse: '<ellipse class="f1" cx="12" cy="12" rx="9" ry="7"/><ellipse class="s" cx="12" cy="12" rx="9" ry="7"/>',
  arrow: '<path class="s" d="M5 19L19 5M10 5h9v9"/>',
  text: '<path class="s" d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  mind: '<circle class="f1" cx="12" cy="12" r="3"/><path class="s" d="M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM5 5l4.8 4.8M19 5l-4.8 4.8M5 19l4.8-4.8M19 19l-4.8-4.8"/><circle class="f2" cx="4" cy="4" r="2"/><circle class="f2" cx="20" cy="4" r="2"/><circle class="f2" cx="4" cy="20" r="2"/><circle class="f2" cx="20" cy="20" r="2"/>',
  eraser: '<path class="f1" d="M3 15l9-9 7 7-6 6H7z"/><path class="s" d="M3 15l9-9 7 7-6 6H7zM8 10l7 7M13 19h8"/>',
  image: '<rect class="f1" x="3" y="4" width="18" height="16" rx="2"/><path class="s" d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 16l5-5 4 4 3-3 6 6M15.5 8.5h.01"/>',
  trash: '<path class="s" d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  undo: '<path class="s" d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo: '<path class="s" d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>',
  zin: '<path class="s" d="M12 6v12M6 12h12"/>', zout: '<path class="s" d="M6 12h12"/>',
  fit: '<path class="s" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  vote: '<path class="f1" d="M7 11l4-7c1.5 0 2.5 1 2.5 2.5V10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7z"/><path class="s" d="M7 11l4-7c1.5 0 2.5 1 2.5 2.5V10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7zM3 11h4v9H3z"/>',
  dup: '<rect class="f1" x="8" y="8" width="12" height="12" rx="2"/><path class="s" d="M8 10a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2zM4 16V6a2 2 0 0 1 2-2h10"/>',
  keys: '<rect class="f1" x="2" y="6" width="20" height="12" rx="2"/><path class="s" d="M2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>',
  side: '<rect class="f1" x="3" y="4" width="18" height="16" rx="2"/><path class="s" d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 4v16"/>',
  wave: '<path class="s" d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2"/>',
  q: '<circle class="f1" cx="12" cy="12" r="9"/><path class="s" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>',
  scale: '<path class="f1" d="M3 14l3-7 3 7a3 3 0 0 1-6 0zM15 14l3-7 3 7a3 3 0 0 1-6 0z"/><path class="s" d="M12 3v18M7 21h10M6 7h12M3 14l3-7 3 7a3 3 0 0 1-6 0zM15 14l3-7 3 7a3 3 0 0 1-6 0z"/>',
  layers: '<path class="f1" d="M12 3l9 5-9 5-9-5z"/><path class="s" d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5"/>'
};
function nci(k, cls) { return '<svg class="ni' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (NCI[k] || '') + '</svg>'; }
function ncEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ncAr(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
function ncIni(n) { n = String(n || '؟').trim(); var p = n.split(/\s+/); return (p[0] || '؟').charAt(0) + (p[1] ? p[1].charAt(0) : ''); }
function ncAv(name, color, cls, extra) { return '<span class="nav' + (cls ? ' ' + cls : '') + '" style="background:' + ncEsc(color || '#287E91') + '" ' + (extra || '') + ' title="' + ncEsc(name) + '">' + ncEsc(ncIni(name)) + '</span>'; }
function ncWhen(ts) {
  var d = new Date(ts), n = new Date(), dd = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
  var t = d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
  return (dd === 0 ? 'النهارده' : dd === 1 ? 'بكرة' : dd === -1 ? 'امبارح' : d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'short' })) + ' • ' + t;
}
function ncLS(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('nc.' + k) || 'null'); localStorage.setItem('nc.' + k, JSON.stringify(v)); } catch (e) { return null; } return v; }
function ncToast(msg, kind, act) {
  var root = NCX.root && NCX.root.querySelector('.ntoasts'); if (!root) return; var t = document.createElement('div'); t.className = 'ntoast' + (kind ? ' ' + kind : ''); t.setAttribute('role', kind === 'err' ? 'alert' : 'status');
  t.innerHTML = '<span>' + ncEsc(msg) + '</span>' + (act ? '<button type="button">' + ncEsc(act[0]) + '</button>' : ''); if (act) t.querySelector('button').onclick = function () { act[1](); t.remove(); };
  root.appendChild(t); setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 320); }, kind === 'err' ? 5200 : 3200);
}
// ---------- الخادم (نفس أصل الموقع؛ الجلسة في ملف تعريف الارتباط)
function ncBase() { return location.protocol === 'file:' ? 'https://hessanu.ah6171317.workers.dev' : ''; }
function ncApi(method, path, body, raw) {
  var o = { method: method, credentials: 'include', headers: {} }; if (body !== undefined) { if (raw) o.body = body; else { o.body = JSON.stringify(body); o.headers['content-type'] = 'application/json'; } }
  return fetch(ncBase() + '/api/nc' + path, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.ok === false) { var e = new Error(j.error || ('تعذّر الاتصال (' + r.status + ')')); e.code = j.code || r.status; e.status = r.status; throw e; } return j; }); },
    function () { var e = new Error('مفيش اتصال بالإنترنت أو الخادم مش متاح.'); e.code = 'net'; throw e; });
}
function ncUpload(path, file, onp) {                                   // رفع بالتقدم (XHR لأن fetch مالوش تقدم رفع)
  return new Promise(function (res, rej) { var x = new XMLHttpRequest(); x.open('PUT', ncBase() + '/api/nc' + path); x.withCredentials = true;
    x.upload.onprogress = function (e) { if (e.lengthComputable && onp) onp(e.loaded / e.total); };
    x.onload = function () { var j = {}; try { j = JSON.parse(x.responseText); } catch (e) { j = {}; } if (x.status >= 200 && x.status < 300 && j.ok !== false) res(j); else rej(new Error(j.error || 'تعذّر رفع الملف')); };
    x.onerror = function () { rej(new Error('انقطع الاتصال أثناء الرفع')); }; x.send(file); });
}
// ---------- فتح وإغلاق الطبقة والمسارات
function ncOpen(route) {
  if (!NCX.root) { var d = document.createElement('div'); d.id = 'nc'; d.setAttribute('role', 'application'); d.setAttribute('aria-label', 'Nutrition Coffee'); document.body.appendChild(d); NCX.root = d; ncBind(d); }
  document.documentElement.style.overflow = 'hidden'; NCX.root.hidden = false;
  route = route || (location.hash.indexOf('#nc') === 0 ? location.hash : '#nc');
  var m = /^#nc\/r\/([a-z0-9]{10})(?:\?k=([a-z0-9]+))?/.exec(route);
  if (m) return ncRoomOpen(m[1], m[2] || '');
  if (route === '#nc/new') return ncCreate();
  return ncHome();
}
function ncClose() { if (typeof ncRoomLeave === 'function') ncRoomLeave(1); clearInterval(NCX.poll); NCX.poll = 0; if (NCX.root) { NCX.root.hidden = true; NCX.root.className = ''; NCX.root.innerHTML = ''; } document.documentElement.style.overflow = ''; if (location.hash.indexOf('#nc') === 0) history.replaceState(null, '', location.pathname + location.search); }
function ncGo(h) { if (location.hash !== h) history.pushState(null, '', h); ncOpen(h); }
window.addEventListener('popstate', function () { if (location.hash.indexOf('#nc') === 0) ncOpen(location.hash); else if (NCX.root && !NCX.root.hidden) ncClose(); });
function ncBind(root) {                                                // تفويض الأحداث داخل الطبقة فقط
  root.addEventListener('click', function (e) { var b = e.target.closest('[data-nc]'); if (!b || !root.contains(b)) return; var f = NCA[b.getAttribute('data-nc')]; if (f) { e.preventDefault(); f(b.getAttribute('data-v'), b, e); } });
  if (!NCX.keyOn) { NCX.keyOn = 1; document.addEventListener('keydown', function (e) { var r = NCX.root; if (r && r.isConnected && r.getClientRects().length && typeof ncKeys === 'function') ncKeys(e); }); }
}
var NCA = {
  close: function () { ncClose(); }, home: function () { ncGo('#nc'); }, create: function () { ncGo('#nc/new'); },
  room: function (id) { var r = NCX.rooms.filter(function (x) { return x.id === id; })[0]; ncGo('#nc/r/' + id + (r && r.key ? '?k=' + r.key : '')); },
  comm: function (c) { NCX.comm = NCX.comm === c ? '' : c; ncHomeRender(); },
  link: function () { var u = prompt('الصق رابط الدعوة'); if (!u) return; var m = /#nc\/r\/[a-z0-9]{10}(\?k=[a-z0-9]+)?/.exec(u); if (m) ncGo(m[0]); else ncToast('الرابط ده مش رابط غرفة Nutrition Coffee', 'err'); },
  resume: function () { var l = ncLS('last'); if (l) ncGo('#nc/r/' + l.id + (l.key ? '?k=' + l.key : '')); }
};
// ---------- الصالون (الرئيسية)
function ncShell(inner) { return '<div role="banner" class="nctop"><button type="button" class="nic" data-nc="close" aria-label="رجوع لزنها Pro">' + nci('back') + '</button><div class="ncbrand">' + ncLogo() + '<div>Nutrition Coffee<small>صالون زنها العلمي</small></div></div><div class="sp"></div>' + inner + '</div>'; }
function ncLogo() { return '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#172D43"/><path d="M10 17h17v6a7 7 0 0 1-7 7h-3a7 7 0 0 1-7-7z" fill="#FBF8F3"/><path d="M27 18.5h1.5a3 3 0 0 1 0 6H27" stroke="#FBF8F3" stroke-width="2" fill="none"/><path d="M14 21h9" stroke="#57C9B3" stroke-width="2.4" stroke-linecap="round"/><path d="M15 9c0 2 1.6 2 1.6 4M20 8c0 2 1.6 2 1.6 4" stroke="#57C9B3" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>'; }
function ncHome() {
  NCX.view = 'home'; if (typeof ncRoomLeave === 'function') ncRoomLeave(1); NCX.root.className = '';
  NCX.root.innerHTML = ncShell('<button type="button" class="nb ghost sm" data-nc="link">' + nci('link') + '<span class="hm"> ادخل برابط</span></button><button type="button" class="nb pri sm" data-nc="create" aria-label="غرفة جديدة">' + nci('plus') + '<span class="hm"> غرفة جديدة</span></button>') + '<div class="ncscroll"><div class="ncwrap" id="nchome">' + ncHomeBody(true) + '</div></div><div class="ntoasts" aria-live="polite"></div>';
  var load = function () { if (document.hidden || NCX.view !== 'home') return; ncApi('GET', '/rooms').then(function (j) { NCX.rooms = j.rooms || []; NCX.err = ''; ncHomeRender(); }, function (e) { NCX.err = e.message; NCX.errCode = e.code; ncHomeRender(); }); };
  load(); clearInterval(NCX.poll); NCX.poll = setInterval(load, 15000);
}
function ncHomeRender() { var h = NCX.root && NCX.root.querySelector('#nchome'); if (h) h.innerHTML = ncHomeBody(false); }
function ncHomeBody(loading) {
  var R = NCX.rooms, now = Date.now(), live = R.filter(function (r) { return r.live && !r.ended; }), soon = R.filter(function (r) { return !r.live && !r.ended && r.starts > now - 600e3; }).sort(function (a, b) { return a.starts - b.starts; });
  var open = R.filter(function (r) { return !r.live && !r.ended && !r.starts; }), books = R.filter(function (r) { return r.type === 'book' && !r.ended; }), cf = NCX.comm, F = function (r) { return !cf || r.comm === cf; };
  var talking = live.reduce(function (a, r) { return a + r.n; }, 0), h = '';
  h += '<section class="nhero"><div><span class="nlive"><i></i>' + (loading ? 'بنشوف مين موجود…' : talking ? ncAr(talking) + ' في الصالون دلوقتي' : 'الصالون فاضي — افتحه انت') + '</span>'
    + '<h1 style="margin-top:14px">اقرا، ارسم، واتناقش<br>على <em>فنجان قهوة</em></h1>'
    + '<p>غرف صوتية للأخصائيين: كتاب مفتوح على نفس الصفحة للكل، سبورة لا نهائية، ومساعد علمي بيرجع للنص اللي بتقروه.</p>'
    + '<div class="acts"><button type="button" class="nb pri" data-nc="create">' + nci('plus') + ' افتح غرفة</button>' + (live.length ? '<button type="button" class="nb ghost" data-nc="room" data-v="' + live[0].id + '">' + nci('door') + ' ادخل «' + ncEsc(live[0].title.slice(0, 22)) + '»</button>' : '<button type="button" class="nb ghost" data-nc="link">' + nci('link') + ' عندي رابط دعوة</button>') + '</div></div>'
    + '<div class="nscene" aria-hidden="true">' + ncScene(live) + '</div></section>';
  if (NCX.err) h += '<div class="nempty" role="alert">' + ncArt('off') + '<div><h3>' + (NCX.errCode === 'access' || NCX.errCode === 401 ? 'سجّل دخولك بحساب «زنها Pro» الأول' : NCX.errCode === 'off' ? 'الصالون لسه مش متفعّل على الخادم' : 'مش قادرين نوصل للصالون') + '</h3><p>' + ncEsc(NCX.err) + '</p><button type="button" class="nb soft sm" data-nc="home">جرّب تاني</button></div></div>';
  var last = ncLS('last');
  if (last && last.id) h += '<section class="nsec"><div class="nresume"><div class="ntop" style="width:64px;height:64px;flex:none">' + ncAv(last.host || 'زنها', '#57C9B3', '', 'style="position:absolute;inset:0;width:64px;height:64px;font-size:22px;background:#57C9B3;color:#14263A"') + '</div><div style="position:relative;min-width:0"><small>آخر جلسة • ' + ncEsc(last.at ? ncWhen(last.at) : '') + '</small><h3>' + ncEsc(last.title) + '</h3>'
    + (last.pages ? '<small>' + (last.mode === 'book' ? 'وقفت عند صفحة ' + ncAr(last.page) + ' من ' + ncAr(last.pages) : 'كنت على السبورة') + '</small><div class="bar"><i style="width:' + Math.round(100 * (last.page || 1) / (last.pages || 1)) + '%"></i></div>' : '') + '</div><button type="button" class="nb" data-nc="resume">' + nci('door') + ' كمّل</button></div></section>';
  h += '<section class="nsec"><div class="nsh"><div><h2>' + nci('cup') + ' مباشر الآن</h2><p>كل طاولة غرفة. الدوائر المضيئة = حد بيتكلم دلوقتي.</p></div>' + (live.length ? '<span class="nlive"><i></i>' + ncAr(live.length) + ' غرفة</span>' : '') + '</div>';
  if (loading) h += '<div class="nfloor">' + [0, 1, 2].map(function () { return '<div class="ntable"><div class="nsk" style="width:150px;height:150px;border-radius:50%"></div><div class="nsk" style="width:70%;height:16px"></div><div class="nsk" style="width:40%;height:12px"></div></div>'; }).join('') + '</div>';
  else if (live.filter(F).length) h += '<div class="nfloor">' + live.filter(F).map(ncTable).join('') + '</div>';
  else h += ncEmpty('floor', cf ? 'مفيش غرف مباشرة في «' + NC_COMM[cf][0] + '» دلوقتي' : 'مفيش حد في الصالون دلوقتي', 'افتح غرفة وابعت الرابط لزمايلك، أو ابدأ قعدة مفتوحة وأول ما حد يدخل هتظهر هنا للكل.', '<button type="button" class="nb teal sm" data-nc="create">' + nci('plus') + ' افتح غرفة</button>');
  h += '</section>';
  var cnt = {}; R.forEach(function (r) { if (!r.ended) cnt[r.comm] = (cnt[r.comm] || 0) + 1; });
  h += '<section class="nsec"><div class="nsh"><div><h2>' + nci('users') + ' المجتمعات</h2><p>اختار مجال، والصالون كله يتفلتر عليه.</p></div></div><div class="ncomm">' + Object.keys(NC_COMM).map(function (k) { return '<button type="button" class="c' + (cf === k ? ' on' : '') + '" style="--cc:' + NC_COMM[k][1] + '" data-nc="comm" data-v="' + k + '" aria-pressed="' + (cf === k) + '"><span class="dot">' + nci(k === 'research' ? 'q' : k === 'sports' ? 'wave' : k === 'clinical' ? 'notes' : 'cup') + '</span><span><b>' + NC_COMM[k][0] + '</b><small>' + (cnt[k] ? ncAr(cnt[k]) + ' غرفة' : 'مفيش غرف لسه') + '</small></span></button>'; }).join('') + '</div></section>';
  var soonF = soon.filter(F); h += '<section class="nsec"><div class="nsh"><div><h2>' + nci('cal') + ' جلسات قادمة</h2><p>اللي اتحدد لها ميعاد.</p></div></div>';
  h += soonF.length ? '<div class="ntime">' + soonF.slice(0, 8).map(function (r) { return '<div class="nslot"><time>' + ncEsc(ncWhen(r.starts)) + '</time><div><b>' + ncEsc(r.title) + '</b><small>' + ncEsc(NC_TYPES[r.type][0]) + ' • ' + ncEsc(r.host) + (r.book ? ' • ' + ncEsc(r.book) : '') + '</small></div><button type="button" class="nb soft sm" data-nc="room" data-v="' + r.id + '">' + (r.starts - now < 900e3 ? 'ادخل' : 'افتح') + '</button></div>'; }).join('') + '</div>'
    : ncEmpty('cal', 'مفيش جلسات متحددة', 'لما تعمل غرفة بميعاد هتظهر هنا بخط زمني للكل.', '');
  h += '</section>';
  var bk = books.filter(F); h += '<section class="nsec"><div class="nsh"><div><h2>' + nci('book') + ' نادي الكتاب</h2><p>كتب بتتقري دلوقتي. الكعب بالنقطة الحمرا = فيه ناس جوه.</p></div></div><div class="nshelf">'
    + bk.slice(0, 18).map(function (r, i) { var c = ['#287E91', '#7A5440', '#2F9E6E', '#5B4BC4', '#C2577E', '#3E7CC9', '#D9A13B', '#172D43'][i % 8], hgt = 170 + (r.id.charCodeAt(0) % 5) * 12; return '<button type="button" class="nspine" style="background:' + c + ' !important;height:' + hgt + 'px" data-nc="room" data-v="' + r.id + '" title="' + ncEsc(r.title) + '">' + (r.live ? '<i class="lv"></i>' : '') + '<span>' + ncEsc(r.book || r.title) + '</span></button>'; }).join('')
    + '<button type="button" class="nspine ghost" style="height:180px" data-nc="create" data-v="book"><span>+ ضيف كتاب</span></button></div><div class="nshelfb"></div></section>';
  var mine = ncLS('comms') || {}, rec = open.concat(soon).filter(function (r) { return mine[r.comm] && F(r); }).slice(0, 6);
  h += '<section class="nsec"><div class="nsh"><div><h2>' + nci('spark') + ' مقترح لك</h2><p>من المجالات اللي بتحضرها.</p></div></div>' + (rec.length ? '<div class="nfloor">' + rec.map(ncTable).join('') + '</div>' : open.filter(F).length ? '<div class="nfloor">' + open.filter(F).slice(0, 6).map(ncTable).join('') + '</div>' : ncEmpty('spark', 'لسه مش عارفين ذوقك', 'أول ما تحضر جلستين هنرشّح لك غرف في نفس المجالات.', '')) + '</section>';
  return h;
}
function ncTable(r) {
  var seats = [], n = Math.min(r.n, 8), ang = function (i, t) { var a = -Math.PI / 2 + i * 2 * Math.PI / t; return 'left:' + (75 + 62 * Math.cos(a) - 19) + 'px;top:' + (75 + 62 * Math.sin(a) - 19) + 'px'; }, tot = Math.max(6, n);
  for (var i = 0; i < tot; i++) { if (i < n) { var nm = r.spk[i] || '', talk = !!r.spk[i]; seats.push('<span class="nav' + (talk ? ' talk' : '') + '" style="' + ang(i, tot) + ';background:' + ['#287E91', '#E0785A', '#7B6CD9', '#2F9E6E', '#D9A13B', '#C2577E', '#3E7CC9', '#8A6B4E'][i % 8] + '">' + (nm ? ncEsc(ncIni(nm)) : '') + '</span>'); } else seats.push('<span class="empty" style="' + ang(i, tot).replace(/(\d+(\.\d+)?)px/g, function (m, v) { return (+v + 4) + 'px'; }) + '"></span>'); }
  return '<div role="article" class="ntable"><div class="ntop"><div class="disc">' + nci(r.type === 'book' ? 'book' : r.type === 'case' ? 'notes' : r.type === 'journal' ? 'q' : 'cup') + '</div>' + seats.join('') + '</div><div style="min-width:0"><h3>' + ncEsc(r.title) + '</h3><div class="meta">' + (r.live ? '<span class="nlive"><i></i>' + ncAr(r.n) + '</span>' : r.starts ? '<span>' + ncEsc(ncWhen(r.starts)) + '</span>' : '') + '<span>' + ncEsc(NC_TYPES[r.type][0]) + '</span><span>•</span><span>' + ncEsc(r.host) + '</span>' + (r.priv === 'invite' ? '<span>' + nci('lock') + '</span>' : '') + '</div></div><button type="button" class="join" data-nc="room" data-v="' + r.id + '" aria-label="ادخل ' + ncEsc(r.title) + '"></button></div>';
}
function ncEmpty(art, t, p, act) { return '<div class="nempty">' + ncArt(art) + '<div><h3>' + ncEsc(t) + '</h3><p>' + ncEsc(p) + '</p>' + act + '</div></div>'; }
function ncArt(k) {                                                    // رسومات الحالات الفارغة (أصلية، بلوحة الصالون)
  var cup = '<path d="M38 44h34v14a17 17 0 0 1-17 17h0a17 17 0 0 1-17-17z" fill="#FBF8F3" stroke="#7A5440" stroke-width="2.5"/><path d="M72 48h4a7 7 0 0 1 0 14h-4" fill="none" stroke="#7A5440" stroke-width="2.5"/><path d="M30 80h50" stroke="#E6D5C1" stroke-width="4" stroke-linecap="round"/>';
  var s = { floor: cup + '<path d="M48 30c0 4 3 4 3 8M58 28c0 4 3 4 3 8" stroke="#57C9B3" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="96" cy="30" r="9" fill="none" stroke="#C9B8A4" stroke-width="2" stroke-dasharray="3 4"/><circle cx="16" cy="54" r="8" fill="none" stroke="#C9B8A4" stroke-width="2" stroke-dasharray="3 4"/>',
    cal: '<rect x="22" y="22" width="70" height="60" rx="10" fill="#FBF8F3" stroke="#287E91" stroke-width="2.5"/><path d="M22 38h70M40 14v16M74 14v16" stroke="#287E91" stroke-width="2.5" stroke-linecap="round"/><circle cx="57" cy="60" r="10" fill="#F6D76B"/>',
    spark: cup + '<path d="M90 16l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#5B4BC4"/>',
    off: cup + '<path d="M86 20l-16 20M70 20l16 20" stroke="#C8443A" stroke-width="3" stroke-linecap="round"/>' };
  return '<svg class="art" viewBox="0 0 110 90" aria-hidden="true">' + (s[k] || s.floor) + '</svg>';
}
function ncScene(live) {                                               // مشهد الصالون: كتاب مفتوح وفنجان ومقاعد حولها، والمقاعد المضيئة حقيقية من الغرف المباشرة
  var spk = []; live.forEach(function (r) { r.spk.forEach(function (n) { if (spk.length < 6) spk.push(n); }); });
  var seats = [[90, 92], [330, 70], [420, 210], [360, 330], [120, 330], [40, 210]].map(function (p, i) { var nm = spk[i], col = ['#287E91', '#E0785A', '#7B6CD9', '#2F9E6E', '#D9A13B', '#C2577E'][i];
    return '<g class="seat"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="26" fill="' + (nm ? col : '#fff') + '" stroke="' + (nm ? '#57C9B3' : '#D9C7B2') + '" stroke-width="' + (nm ? 5 : 2) + '" ' + (nm ? '' : 'stroke-dasharray="4 5"') + '/>' + (nm ? '<text x="' + p[0] + '" y="' + (p[1] + 7) + '" text-anchor="middle" fill="#fff" font-size="20" font-weight="700" font-family="Zenha Head,sans-serif">' + ncEsc(ncIni(nm)) + '</text>' : '') + '</g>'; }).join('');
  return '<svg viewBox="0 0 460 400"><ellipse cx="230" cy="215" rx="165" ry="120" fill="#fff" opacity=".7"/><ellipse cx="230" cy="222" rx="150" ry="104" fill="#EADBC8"/>'
    + '<g transform="translate(150 150)"><path d="M0 18c26-14 54-14 80 0v80c-26-14-54-14-80 0z" fill="#FBF8F3" stroke="#C9B49C"/><path d="M80 18c26-14 54-14 80 0v80c-26-14-54-14-80 0z" fill="#fff" stroke="#C9B49C"/><path d="M14 38h52M14 50h46M14 62h52M94 38h52M94 50h40M94 62h50" stroke="#C9D3DC" stroke-width="4" stroke-linecap="round"/><rect x="92" y="45" width="44" height="10" rx="3" fill="#F6D76B" opacity=".75"/></g>'
    + '<g transform="translate(320 205)"><path d="M0 0h40v18a18 18 0 0 1-18 18h-4A18 18 0 0 1 0 18z" fill="#fff" stroke="#7A5440" stroke-width="2.5"/><path d="M40 5h4a7 7 0 0 1 0 14h-4" fill="none" stroke="#7A5440" stroke-width="2.5"/><ellipse cx="20" cy="2" rx="18" ry="4" fill="#7A5440"/><g class="steam"><path d="M12-8c0-6 6-6 6-14M24-8c0-6 6-6 6-14" stroke="#57C9B3" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>'
    + '<g class="wave" transform="translate(84 196)"><rect x="0" y="0" width="5" height="22" rx="2.5" fill="#287E91"/><rect x="9" y="-6" width="5" height="34" rx="2.5" fill="#287E91"/><rect x="18" y="2" width="5" height="18" rx="2.5" fill="#287E91"/><rect x="27" y="-3" width="5" height="28" rx="2.5" fill="#287E91"/></g>'
    + seats + '</svg>';
}
// ---------- إنشاء غرفة: خطوات ومعاينة حية
var NC_STEPS = ['type', 'topic', 'who', 'when', 'book', 'perms'];
function ncCreate() {
  NCX.view = 'create'; NCX.root.className = ''; var pre = /book/.test(location.hash) ? 'book' : 'open';
  NCX.cw = NCX.cw && !NCX.cw.done ? NCX.cw : { i: 0, d: { type: pre, title: '', topic: '', aud: 'all', priv: 'public', comm: 'general', starts: 0, dur: 60, book: '', perms: { speak: 'all', draw: 'all', note: 'all', ai: true } }, file: null };
  NCX.root.innerHTML = ncShell('<button type="button" class="nb ghost sm" data-nc="home">إلغاء</button>') + '<div class="ncscroll"><div class="ncwrap"><div class="ncreate"><div id="ncstep"></div><div class="npreview" id="ncprev" aria-label="معاينة الغرفة"></div></div></div></div><div class="ntoasts" aria-live="polite"></div>';
  ncStep();
}
function ncStep() {
  var W = NCX.cw, d = W.d, k = NC_STEPS[W.i], h = '<div role="navigation" class="nsteps" aria-label="خطوات الإنشاء">' + NC_STEPS.map(function (s, i) { return '<button type="button" class="' + (i === W.i ? 'on' : i < W.i ? 'done' : '') + '" data-nc="cwTo" data-v="' + i + '" aria-label="خطوة ' + (i + 1) + '"' + (i === W.i ? ' aria-current="step"' : '') + '></button>'; }).join('') + '</div><div class="nstep">';
  if (k === 'type') h += '<h2>نوع القعدة</h2><p>كل نوع بيفتح الغرفة على الأداة المناسبة له.</p><div class="ntypes">' + Object.keys(NC_TYPES).map(function (t) { return '<button type="button" class="ntype' + (d.type === t ? ' on' : '') + '" data-nc="cwSet" data-v="type:' + t + '" aria-pressed="' + (d.type === t) + '">' + nci(t === 'book' ? 'book' : t === 'case' ? 'notes' : t === 'journal' ? 'q' : 'cup') + '<b>' + NC_TYPES[t][0] + '</b><small>' + NC_TYPES[t][1] + '</small></button>'; }).join('') + '</div>';
  if (k === 'topic') h += '<h2>الموضوع</h2><p>عنوان قصير يبان على الطاولة في الصالون.</p><div class="nrows"><label class="nfield"><span>العنوان</span><input class="nin" id="ncT" maxlength="80" value="' + ncEsc(d.title) + '" placeholder="مثلاً: الفصل ٥ — تنظيم سكر الدم"></label><label class="nfield"><span>عن إيه بالظبط؟ (اختياري)</span><textarea class="nin" id="ncP" maxlength="300" placeholder="الأسئلة اللي عايزين نوصل لإجابتها">' + ncEsc(d.topic) + '</textarea></label><div class="nfield"><span>المجال</span><div class="nseg">' + Object.keys(NC_COMM).map(function (c) { return '<button type="button" class="nchip' + (d.comm === c ? ' on' : '') + '" data-nc="cwSet" data-v="comm:' + c + '">' + NC_COMM[c][0] + '</button>'; }).join('') + '</div></div></div>';
  if (k === 'who') h += '<h2>مين يحضر؟</h2><p>الجمهور بيظهر على الطاولة، والخصوصية بتحدد مين يشوفها.</p><div class="nrows"><div class="nfield"><span>الجمهور</span><div class="nseg">' + Object.keys(NC_AUD).map(function (a) { return '<button type="button" class="nchip' + (d.aud === a ? ' on' : '') + '" data-nc="cwSet" data-v="aud:' + a + '">' + NC_AUD[a] + '</button>'; }).join('') + '</div></div><div class="nfield"><span>الخصوصية</span><div class="ntypes"><button type="button" class="ntype' + (d.priv === 'public' ? ' on' : '') + '" data-nc="cwSet" data-v="priv:public">' + nci('globe') + '<b>في الصالون</b><small>أي أخصائي على زنها يشوفها ويدخل.</small></button><button type="button" class="ntype' + (d.priv === 'invite' ? ' on' : '') + '" data-nc="cwSet" data-v="priv:invite">' + nci('lock') + '<b>بدعوة</b><small>مش هتظهر في الصالون؛ بتدخل برابط فيه مفتاح.</small></button></div></div></div>';
  if (k === 'when') { var v = d.starts ? new Date(d.starts - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : ''; h += '<h2>إمتى؟</h2><p>دلوقتي ولا بميعاد؟ الجلسات المتحددة بتظهر في الخط الزمني.</p><div class="nrows"><div class="ntog" role="group"><button type="button" class="' + (!d.starts ? 'on' : '') + '" data-nc="cwNow" data-v="1">دلوقتي</button><button type="button" class="' + (d.starts ? 'on' : '') + '" data-nc="cwNow" data-v="0">بميعاد</button></div>' + (d.starts ? '<label class="nfield"><span>الميعاد</span><input class="nin" type="datetime-local" id="ncW" value="' + v + '"></label>' : '') + '<div class="nfield"><span>المدة المتوقعة</span><div class="nseg">' + [30, 60, 90, 120].map(function (m) { return '<button type="button" class="nchip' + (d.dur === m ? ' on' : '') + '" data-nc="cwSet" data-v="dur:' + m + '">' + ncAr(m) + ' دقيقة</button>'; }).join('') + '</div></div></div>'; }
  if (k === 'book') h += '<h2>الكتاب أو الورقة</h2><p>' + (d.type === 'book' || d.type === 'journal' ? 'ارفع ملف PDF وهيفتح للكل على نفس الصفحة.' : 'اختياري: ممكن تضيف PDF وتفتحه وقت ما تحب.') + '</p><div class="nrows"><div class="ndrop" id="ncdrop" tabindex="0" role="button" aria-label="اختار ملف PDF">' + nci('book') + '<b>' + (W.file ? ncEsc(W.file.name) : 'اسحب ملف PDF هنا') + '</b><small>' + (W.file ? ncAr(Math.round(W.file.size / 1048576 * 10) / 10) + ' ميجابايت' : 'أو دوس للاختيار • حد أقصى ٤٠ ميجابايت') + '</small><input type="file" id="ncF" accept="application/pdf" hidden></div><label class="nfield"><span>اسم الكتاب</span><input class="nin" id="ncB" maxlength="120" value="' + ncEsc(d.book) + '" placeholder="مثلاً: Krause and Mahan’s Food & the Nutrition Care Process"></label><label style="display:flex;gap:10px;align-items:flex-start;font-size:13px;color:var(--nc-ink2)"><input type="checkbox" id="ncR"' + (W.rights ? ' checked' : '') + ' style="margin-top:5px"> عندي حق مشاركة الملف ده مع الحاضرين لغرض الدراسة، والملف هيتشاف جوه الغرفة بس.</label></div>';
  if (k === 'perms') h += '<h2>صلاحيات الحاضرين</h2><p>انت المضيف: تقدر تغيّر ده وتدّي الكلام لأي حد أثناء الجلسة.</p><div class="nrows">' + [['speak', 'الكلام', 'المايك مفتوح للكل، ولا اللي يرفع إيده وانت تسمح له'], ['draw', 'الرسم على السبورة', 'الكل يضيف ويعدّل، ولا انت بس'], ['note', 'التظليل والتعليق', 'على صفحات الكتاب']].map(function (p) { return '<div class="nperm"><div><b>' + p[1] + '</b><small>' + p[2] + '</small></div><div class="ntog" role="group"><button type="button" class="' + (d.perms[p[0]] === 'all' ? 'on' : '') + '" data-nc="cwPerm" data-v="' + p[0] + ':all">الكل</button><button type="button" class="' + (d.perms[p[0]] === 'host' ? 'on' : '') + '" data-nc="cwPerm" data-v="' + p[0] + ':host">' + (p[0] === 'speak' ? 'بإذن' : 'المضيف') + '</button></div></div>'; }).join('')
    + '<div class="nperm"><div><b>' + nci('spark') + ' Nutrition AI</b><small>مساعد اختياري بيرجع للنص المظلل. الغرفة شغالة من غيره.</small></div><div class="ntog"><button type="button" class="' + (d.perms.ai ? 'on' : '') + '" data-nc="cwPerm" data-v="ai:1">متاح</button><button type="button" class="' + (!d.perms.ai ? 'on' : '') + '" data-nc="cwPerm" data-v="ai:0">مقفول</button></div></div></div>';
  h += '<div class="nnav">' + (W.i ? '<button type="button" class="nb ghost" data-nc="cwTo" data-v="' + (W.i - 1) + '">' + nci('prev') + ' رجوع</button>' : '') + '<div class="sp"></div>' + (W.i < NC_STEPS.length - 1 ? '<button type="button" class="nb pri" data-nc="cwTo" data-v="' + (W.i + 1) + '">التالي ' + nci('next') + '</button>' : '<button type="button" class="nb teal" data-nc="cwGo" id="ncGoBtn">' + nci('door') + ' افتح الغرفة</button>') + '</div></div>';
  var el = NCX.root.querySelector('#ncstep'); el.innerHTML = h; ncPrev(); ncStepBind();
  var f = el.querySelector('input.nin,textarea.nin'); if (f && k === 'topic') f.focus();
}
function ncStepBind() {
  var W = NCX.cw, d = W.d, q = function (s) { return NCX.root.querySelector(s); };
  [['#ncT', 'title'], ['#ncP', 'topic'], ['#ncB', 'book']].forEach(function (p) { var e = q(p[0]); if (e) e.addEventListener('input', function () { d[p[1]] = e.value; ncPrev(); }); });
  var w = q('#ncW'); if (w) w.addEventListener('change', function () { var t = new Date(w.value).getTime(); if (t) d.starts = t; ncPrev(); });
  var r = q('#ncR'); if (r) r.addEventListener('change', function () { W.rights = r.checked; });
  var dr = q('#ncdrop'), fi = q('#ncF'); if (dr) {
    var pick = function (f) { if (!f) return; if (f.type !== 'application/pdf' && !/\.pdf$/i.test(f.name)) return ncToast('الملف لازم يكون PDF', 'err'); if (f.size > 40 * 1048576) return ncToast('الملف أكبر من ٤٠ ميجابايت', 'err'); W.file = f; if (!d.book) d.book = f.name.replace(/\.pdf$/i, '').slice(0, 120); ncStep(); };
    dr.addEventListener('click', function () { fi.click(); }); dr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } }); fi.addEventListener('change', function () { pick(fi.files[0]); });
    dr.addEventListener('dragover', function (e) { e.preventDefault(); dr.classList.add('over'); }); dr.addEventListener('dragleave', function () { dr.classList.remove('over'); }); dr.addEventListener('drop', function (e) { e.preventDefault(); dr.classList.remove('over'); pick(e.dataTransfer.files[0]); });
  }
}
function ncPrev() {
  var d = NCX.cw.d, p = NCX.root.querySelector('#ncprev'); if (!p) return; var book = d.type === 'book' || d.type === 'journal', lines = '';
  if (book) for (var i = 0; i < 9; i++) lines += '<i class="ln" style="top:' + (14 + i * 11) + '%;' + (i % 2 ? 'right:8%;width:34%' : 'right:56%;width:' + (30 - i) + '%') + '"></i>';
  else lines = '<i class="stk" style="background:#F6D76B;top:18%;right:16%"></i><i class="stk" style="background:#9FD8C9;top:40%;right:38%;transform:rotate(2deg)"></i><i class="stk" style="background:#F4B3A6;top:22%;right:62%"></i><svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M28 18 Q40 30 52 33" stroke="#172D43" stroke-width=".6" fill="none" marker-end="url(#a)"/></svg>';
  p.innerHTML = '<div class="pt"><span class="nlive"><i></i>' + (d.starts ? ncEsc(ncWhen(d.starts)) : 'مباشر') + '</span><b>' + ncEsc(d.title || 'عنوان الغرفة') + '</b>' + (d.priv === 'invite' ? nci('lock') : '') + '</div>'
    + '<div class="tags"><span>' + NC_TYPES[d.type][0] + '</span><span>' + NC_COMM[d.comm][0] + '</span><span>' + NC_AUD[d.aud] + '</span>' + (d.book ? '<span>' + nci('book').replace('class="ni"', 'class="ni" style="width:12px;height:12px;display:inline"') + ' ' + ncEsc(d.book.slice(0, 30)) + '</span>' : '') + '</div>'
    + '<div class="pm ' + (book ? 'book' : 'board') + '">' + lines + (book && d.book ? '<i class="ln" style="top:36%;right:8%;width:26%;height:9px;background:#F6D76B;opacity:.8"></i>' : '') + '</div>'
    + '<div class="pb">' + ncAv(NCX.me ? NCX.me.name : 'انت', '#287E91') + '<span class="nav" style="background:#E0785A;opacity:.35"></span><span class="nav" style="background:#7B6CD9;opacity:.2"></span><small style="opacity:.7;flex:1">' + (d.perms.speak === 'all' ? 'المايك مفتوح للكل' : 'الكلام بإذن المضيف') + ' • ' + (d.perms.draw === 'all' ? 'الكل يرسم' : 'المضيف يرسم') + '</small>' + (d.perms.ai ? '<span class="nbadge" style="background:rgba(207,200,255,.2);color:#CFC8FF">AI</span>' : '') + '</div>';
}
Object.assign(NCA, {
  cwTo: function (v) { var W = NCX.cw, i = +v; if (i > W.i && NC_STEPS[W.i] === 'topic' && W.d.title.trim().length < 3) { ncToast('اكتب عنوان للغرفة الأول (٣ حروف على الأقل)', 'err'); var t = NCX.root.querySelector('#ncT'); if (t) t.focus(); return; } W.i = Math.max(0, Math.min(NC_STEPS.length - 1, i)); ncStep(); },
  cwSet: function (v) { var p = v.split(':'), d = NCX.cw.d; d[p[0]] = p[0] === 'dur' ? +p[1] : p[1]; ncStep(); },
  cwNow: function (v) { var d = NCX.cw.d; d.starts = v === '1' ? 0 : (d.starts || (Math.ceil(Date.now() / 1800e3) * 1800e3 + 3600e3)); ncStep(); },
  cwPerm: function (v) { var p = v.split(':'), d = NCX.cw.d; d.perms[p[0]] = p[0] === 'ai' ? p[1] === '1' : p[1]; ncStep(); },
  cwGo: function (v, btn) {
    var W = NCX.cw, d = W.d; if (d.title.trim().length < 3) { W.i = 1; ncStep(); return ncToast('اكتب عنوان للغرفة الأول', 'err'); }
    if (W.file && !W.rights) { W.i = 4; ncStep(); return ncToast('أكّد إن عندك حق مشاركة الملف', 'err'); }
    btn.disabled = true; btn.innerHTML = '<span class="nthink"><i><b></b><b></b><b></b></i></span> بنجهّز الغرفة…';
    ncApi('POST', '/rooms', d).then(function (j) {
      var go = function () { W.done = 1; NCX.cw = null; var c = ncLS('comms') || {}; c[d.comm] = (c[d.comm] || 0) + 1; ncLS('comms', c); ncGo('#nc/r/' + j.id + (j.key ? '?k=' + j.key : '')); };
      if (!W.file) return go();
      return ncUpload('/room/' + j.id + '/book?name=' + encodeURIComponent(d.book || W.file.name), W.file, function (p) { btn.innerHTML = 'بنرفع الكتاب ' + ncAr(Math.round(p * 100)) + '٪'; }).then(go, function (e) { ncToast('الغرفة اتعملت بس الكتاب مارفعش: ' + e.message + '. تقدر ترفعه من جوه الغرفة.', 'err'); go(); });
    }, function (e) { btn.disabled = false; btn.innerHTML = nci('door') + ' افتح الغرفة'; ncToast(e.message, 'err'); });
  }
});
if (typeof A !== 'undefined') A.ncOpen = function () { ncGo('#nc'); };
if (location.hash.indexOf('#nc') === 0) setTimeout(function () { ncOpen(location.hash); }, 600);
