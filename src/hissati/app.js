// ================= «زنها» — تطبيق العميل الحقيقي (تقدّمه المحطة الوسيطة نفسها على «/»)
// الرابط من الأخصائي: https://<المحطة>/#t=<رمز الدعوة>.<بصمة مفتاح الأخصائي>  — الجزء بعد # لا يصل أي خادم.
// 1) يقرأ الدعوة من المحطة ويتحقق أن مفتاح الأخصائي يطابق البصمة في الرابط  2) رمز دخول من 4 أرقام يقفل كل بيانات الجهاز (PBKDF2 + AES-GCM)
// 3) ينضم (هوية موقّعة جديدة) ويُرسل بيانات التسجيل مشفّرة لمفتاح الأخصائي  4) يستقبل الاعتماد والخطة والرسائل، ويرسل المتابعة والوزن والتفضيلات.
// كل رسالة تحمل رمز الدعوة (سر مشترك لا تعرفه المحطة) فلا يستطيع أحد غير الأخصائي مراسلة العميل باسمه، والعكس.
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HXC = window.HXC, API = location.origin, LOGO = window.HX_LOGO || '';
// ---------- أيقونات خطية (نفس مكتبة حصة)
const P = {
  today:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  trend:'<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  swap:'<path d="m16 3 4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/>',
  edit:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  up:'<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
  down:'<path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>',
  back:'<path d="m9 18 6-6-6-6"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  pulse:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  dumb:'<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
  vol:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  trip:'<path d="M5 19c0-6 7-4 7-9s4-5 7-4"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="6" r="2"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  star:'<path d="M12 3l2.4 5.2 5.6.7-4.1 3.9 1 5.6L12 15.6 7.1 18.4l1-5.6L4 8.9l5.6-.7z"/>',
  cup:'<path d="M5 11h10v3a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM15 12h1.5a2 2 0 0 1 0 4H15M8 4v3M11 4v3"/>',
  moonbowl:'<path d="M4 12h16a8 8 0 0 1-16 0zM9 4c-1 1.2 1 2 0 3.2M14 4c-1 1.2 1 2 0 3.2"/>',
  flame:'<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2.5 2 2.5C11 9 11 6 12 3z"/>',
  utensils:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  apple:'<path d="M12 7c-1-1.2-2.6-1.8-4-1.5C5 6.1 3.5 9.1 4 12.5c.6 4.2 3.3 8.3 6 8.5.8.1 1.4-.4 2-.4s1.2.5 2 .4c2.7-.2 5.4-4.3 6-8.5.5-3.4-1-6.4-4-7-1.4-.3-3 .3-4 1.5Z"/><path d="M12 7c0-2 1-3.8 3-4.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  cart:'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  sparkle:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
  alert:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  scale:'<path d="M16 16.5 19 9l3 7.5a3.5 3.5 0 0 1-6 0zM2 16.5 5 9l3 7.5a3.5 3.5 0 0 1-6 0z"/><path d="M7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  walk:'<circle cx="13" cy="4" r="2"/><path d="m9 21 2-6 3 3v3M7 12l3-4 4 1 2 3 3 1M10 8l-1 5"/>',
  drop:'<path d="M12 2.7s6 6.4 6 11.3a6 6 0 0 1-12 0c0-4.9 6-11.3 6-11.3z"/>',
  glass:'<path d="M5 3h14l-1.6 16.2A2 2 0 0 1 15.4 21H8.6a2 2 0 0 1-2-1.8z"/><path d="M5.8 10.5c2-.9 4.2-.9 6.2 0s4.2.9 6.2 0"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  dumbbell:'<path d="M6.5 6.5 17.5 17.5"/><path d="m21 21-1-1M3 3l1 1"/><path d="m18 22 4-4M2 6l4-4M3 10l7-7M14 21l7-7"/>',
  msg:'<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 3.5 11.5 8.5 8.5 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/>',
  reset:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  share:'<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  plusSq:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  news:'<path d="M4 22h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
  play:'<path d="M6 3l14 9-14 9z"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  camera:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3.5"/>',
  book:'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'
};
Object.assign(P, {                                  // 2.50: أيقونات الرئيسية الجديدة
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  aup:'<path d="M6 15l6-6 6 6"/>', adn:'<path d="M6 9l6 6 6-6"/>', minus:'<path d="M5 12h14"/>'
});
const I = (n, c) => '<svg class="ico' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>';
const MEALS = [['B', 'الفطور', 'sun'], ['L', 'الغداء', 'utensils'], ['D', 'العشاء', 'moon'], ['S', 'السناك', 'apple']];
const CATS = [['نشويات', [0]], ['بقوليات', [1]], ['لحوم ودواجن وأسماك', [2, 3, 4, 5]], ['ألبان', [6, 7, 8]], ['خضار', [9]], ['فاكهة', [10]], ['دهون ومكسرات', [11]], ['أخرى', [12]]];
const CUP = 0.25, KEY = 'hissati_v1', TKEY = 'hissati_inv', POLL = 30000;
const now = () => Date.now();
let TODAY = new Date().getDay();                  // 0 = الأحد، مثل ترتيب أيام حصة
const dkey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dateFor = (dow) => { const d = new Date(); d.setDate(d.getDate() - (TODAY - dow)); return dkey(d); };   // يوم من الأسبوع الحالي
const latin = (s) => String(s).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6F0).replace(/٫/g, '.').replace(/٬/g, '');
const numOnly = (s) => latin(s).replace(/[,،]/g, '.').replace(/[^\d.]/g, '');

// ---------- الحالة: S تُحفظ مشفّرة برمز الدخول، وV مؤقتة للعرض فقط
const fresh = () => ({
  v: 1, screen: 'invite', step: 1, tab: 'today', day: TODAY, foodCat: 0, foodQ: '', prefCat: 0, prefQ: '',
  p: { name: '', phone: '', sex: '', age: '', weight: '', height: '', act: 2, goal: 1, cond: [], allg: [], meds: '', notes: '',
       like: { B: [], L: [], D: [], S: [] }, nope: { B: [], L: [], D: [], S: [] }, food: {}, wake: '07:00', sleep: '23:00', nmeals: 5, wdays: [], bf: '', sport: '', gphase: '', supp: '', sched: null, cq: {} },
  consent: false, req: 'none', reqMsg: '', code: '', plan: null, pm: null, pv: 0, log: {}, weights: [], prefLog: [], pending: [], msgs: [], unreadC: 0, chat: false, ctx: '',
  photos: [], wh: null, chal: null, chLogo: {}, ach: [], kit: [], kitLogo: '', rem: { water: false, meals: false }, remSig: '', ident: null, tok: '', fp: '', did: '', cid: '', dEnc: null, dname: '', dpf: null, cat: {}, after: 0, outbox: [], removed: false
});
let S = null, K = null, SALT = null, DATA = {}, CUPS = 10;
const V = { screen: 'boot', err: '', pin: '', pin1: '', busy: false, tries: 0, until: 0, online: true, polling: false, timer: 0 };
let sheet = null, toastT = 0, toastMsg = '';
function mkData() {
  const c = S.cat || {}, m = S.pm || {};
  DATA = { groups: m.groups || c.groups || [], dayNames: m.dayNames || c.days || ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], bank: c.bank || [], foods: c.foods || [], conditions: c.conditions || [], allergens: c.allergens || [], activity: c.activity || [], goals: c.goals || [], kcal: m.kcal || 0, pro: m.pro || 0, water: m.water || 2 };
  CUPS = Math.max(4, Math.min(16, Math.round(DATA.water / CUP)));
}
// ---------- التخزين المشفّر على الجهاز
const enc = new TextEncoder(), dec = new TextDecoder();
async function pinKey(pin, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 200000 }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
async function persist() {
  const st = S, key = K, salt = SALT; if (!st || !key || st.__tmp) return; const iv = crypto.getRandomValues(new Uint8Array(12));
  const cut = dkey(new Date(now() - 70 * 86400000)); Object.keys(st.log).forEach((k) => { if (k < cut) delete st.log[k]; });
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(st)));
  try { localStorage.setItem(KEY, JSON.stringify({ v: 1, s: HXC.b64u(salt), iv: HXC.b64u(iv), c: HXC.b64u(c), dn: st.dname })); } catch (e) { toast('تعذّر الحفظ على الجهاز — المساحة ممتلئة؟'); }
}
let saveT = 0; const save = () => { clearTimeout(saveT); saveT = setTimeout(persist, 200); };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(saveT); persist(); } else if (K) { TODAY = new Date().getDay(); poll(); almCheck(); almTick(); } });
async function unlock(pin) {
  const r = JSON.parse(localStorage.getItem(KEY)), salt = HXC.unb64u(r.s), key = await pinKey(pin, salt);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: HXC.unb64u(r.iv) }, key, HXC.unb64u(r.c));
  S = Object.assign(fresh(), JSON.parse(dec.decode(pt))); K = key; SALT = salt; S.chat = false; S.day = TODAY; mkData();
}
// ---------- الشبكة
async function api(method, path, obj, unsigned) {
  if (DEMO) return method === 'GET' && /^\/v1\/feed/.test(path) ? { posts: DEMO.posts || [], more: false } : {};
  const body = obj === undefined ? '' : JSON.stringify(obj), h = { 'content-type': 'application/json' };
  if (!unsigned) h.authorization = await HXC.signReq(S.ident, method, path, body);
  let r; try { r = await fetch(API + path, { method, headers: h, body: method === 'POST' ? body : undefined, cache: 'no-store' }); } catch (e) { const x = new Error('لا اتصال بالإنترنت'); x.net = 1; throw x; }
  const j = await r.json().catch(() => ({})); if (!r.ok) { const x = new Error(j.error || 'خطأ (' + r.status + ')'); x.code = j.code; x.status = r.status; throw x; }
  V.online = true; return j;
}
function send(payload) {                           // صندوق صادر: يُرسل الآن، ويُعاد لاحقاً إن انقطع الإنترنت (المتابعة اليومية تُدمج بآخر نسخة لليوم)
  if (DEMO) return Promise.resolve();
  payload.a = S.tok; payload.ts = payload.ts || now();
  if (payload.t === 'log') S.outbox = S.outbox.filter((q) => !(q.t === 'log' && q.d === payload.d));
  if (payload.t === 'prefs') S.outbox = S.outbox.filter((q) => q.t !== 'prefs' || (payload.changes = (q.changes || []).concat(payload.changes || []), false));
  S.outbox.push(payload); save(); return flush();
}
let flushing = null; const PUSHT = ['intake', 'msg', 'health'];     // ما يستحق إشعاراً للأخصائي (المتابعة اليومية تصل بصمت)
function flush() {
  if (flushing) return flushing;
  flushing = (async () => {
    while (S && S.outbox.length) {
      const q = S.outbox[0];
      try { const box = await HXC.seal(S.dEnc, q); await api('POST', '/v1/send', { to: S.did, box, push: PUSHT.indexOf(q.t) >= 0 }); S.outbox.shift(); save(); }
      catch (e) {
        if (e.status === 413 || e.status === 400) { S.outbox.shift(); continue; }        // رسالة مرفوضة نهائياً: تُسقط ويستمر الباقي
        if (e.net) { V.online = false; render(); } else if (e.code === 'unknown') { S.removed = true; S.outbox = []; render(); }
        break;
      }
    }
  })().finally(() => { flushing = null; });
  return flushing;
}
// الشات المفتوح: تحقق كل 5 ثوانٍ ما دام ظاهراً (بدل 30 ثانية) فتظهر رسائل الأخصائي فوراً تقريباً
// 2.40 سؤال المحطة بإيقاع متكيّف: في المحادثة 5 ث ثم يتباعد لحد 20 ث لو مفيش جديد، ويرجع 5 ث مع أي رسالة أو لمسة؛
// وبرّه المحادثة 30 ث، و60 ث بعد 10 مرات بلا جديد، و90 ث لو الإشعارات شغّالة (الإشعار نفسه بيصحّي التطبيق فوراً)
const chatGap = () => [5, 5, 8, 12, 20][Math.min(V.idle || 0, 4)] * 1000;
const mainGap = () => (typeof pushState === 'function' && pushState() === 'on' ? 90 : (V.idle || 0) >= 10 ? 60 : 30) * 1000;
const pollDue = (gap) => now() - (V.pAt || 0) >= gap;
setInterval(() => { if (S && S.chat && K && !document.hidden && !V.polling && pollDue(chatGap())) poll(); }, 1000);
['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { if (S && S.chat && (V.idle || 0) > 1) V.idle = 1; }, { passive: true }));
async function poll() {
  if (!S || !K || !S.cid || V.polling || S.removed) return; V.polling = true; V.pAt = now(); const out = !!(S.outbox && S.outbox.length);
  try {
    await flush();
    const j = await api('GET', '/v1/inbox?after=' + (S.after || 0)); let mx = S.after || 0, ch = 0;
    for (const m of j.msgs) {
      mx = Math.max(mx, m.id); if (m.kind !== 'e' || m.from !== S.did) continue;
      let p = null; try { p = await HXC.open(S.ident, m.body); } catch (e) { continue; }
      if (p && p.a === S.tok) ch += handle(p) ? 1 : 0;
    }
    try { ch += await zcPoll(); } catch (e) { }
    if (j.msgs.length) { S.after = mx; await persist(); api('POST', '/v1/ack', { upTo: mx }).catch(() => { }); }
    V.idle = j.msgs.length || ch || out ? 0 : (V.idle || 0) + 1;
    if (ch || !V.online) { V.online = true; render(); }
    if (j.more) setTimeout(poll, 300); else bkTick();
  } catch (e) { if (e.net) { if (V.online) { V.online = false; render(); } } else if (e.code === 'unknown') { S.removed = true; persist(); render(); } }
  finally { V.polling = false; }
}
// ---------- الإشعارات والتطبيق مغلق (Web Push بلا محتوى عبر عامل الخدمة /sw.js)
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const DEMO = window.HX_DEMO || null;                  // نسخة تجريبية للعرض (hissati_demo.html): حساب وهمي بلا شبكة ولا حفظ ولا عامل خدمة
let swReg = null;
if (!DEMO && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  swReg = navigator.serviceWorker.register('/sw.js').catch(() => null);
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.t === 'rem') { if (S && e.data.items && e.data.items.length && V.screen === '') almFire(e.data.items); else if (S) toast(e.data.text); return; } if (e.data && e.data.t === 'push') { poll(); fdLoad().then(() => { if (S) render(); }); } });
}
function pushState() {
  if (!pushOk()) return isIOS && !standalone ? 'ios' : 'na';
  if (Notification.permission === 'denied') return 'denied';
  return Notification.permission === 'granted' && S && S.pushEp ? 'on' : 'off';
}
async function pushSetup(ask) {
  if (!S || !S.cid || !pushOk() || !swReg) return pushState();
  let perm = Notification.permission; if (perm === 'default' && ask) perm = await Notification.requestPermission();
  if (perm !== 'granted') return pushState();
  try {
    const reg = await Promise.race([swReg, new Promise((r) => setTimeout(() => r(null), 8000))]); if (!reg) throw new Error('sw');
    await Promise.race([navigator.serviceWorker.ready, new Promise((r, j) => setTimeout(() => j(new Error('sw')), 8000))]);
    let sub = await reg.pushManager.getSubscription();
    if (!sub) { const k = await (await fetch(API + '/v1/push/key', { cache: 'no-store' })).json(); sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: HXC.unb64u(k.key) }); }
    if (sub.endpoint !== S.pushEp || !S.pushAt || now() - S.pushAt > 7 * 86400000) { await api('POST', '/v1/push/sub', { ep: sub.endpoint }); S.pushEp = sub.endpoint; S.pushAt = now(); save(); }
  } catch (e) { V.pushErr = 1; }
  return pushState();
}
function notifCard(compact) {                       // بطاقة حالة الإشعارات (شاشة الانتظار، اليوم، الحساب)
  const st = pushState();
  if (st === 'on') return compact ? '' : '<p class="dim">' + I('check') + ' الإشعارات مفعّلة: يصلك خبر الخطة ورسائل أخصائيك والتطبيق مغلق.</p>';
  if (st === 'na') return '';
  if (compact && S.notifLater && now() - S.notifLater < 3 * 86400000) return '';
  const body = st === 'ios' ? 'على آيفون: افتح «زنها» في Safari ← زر المشاركة ← «إضافة إلى الشاشة الرئيسية»، ثم افتحه من الأيقونة وفعّل الإشعارات.'
    : st === 'denied' ? 'الإشعارات محظورة لهذا الموقع. فعّلها من إعدادات المتصفح ← الإشعارات ← السماح لـ«زنها».'
    : 'ليصلك خبر خطتك ورد أخصائيك حتى والتطبيق مغلق.' + (V.pushErr ? ' (تعذّر التفعيل الآن؛ أعد المحاولة)' : '');
  return '<div class="banner info notif">' + I('alert') + '<span>' + body + (st === 'off' ? '<br><button class="btn sm" data-act="notif" style="margin-top:8px">تفعيل الإشعارات</button>' + (compact ? ' <button class="link" data-act="notifLater">لاحقاً</button>' : '') : '') + '</span></div>';
}
// ---------- التثبيت من المتصفح (بلا متجر): زر التثبيت في Chrome/أندرويد، وخطوات «إضافة إلى الشاشة الرئيسية» على آيفون
let bip = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); bip = e; if (S || V.khg || V.screen === 'inst') render(); });
window.addEventListener('appinstalled', () => { bip = null; if (V.screen === 'inst') { V.instDone = 1; render(); } else if (S) toast('ثُبّت «زنها» على جهازك ✓ افتحه من أيقونته'); });
const inApp = /FBAN|FBAV|Instagram|Line\/|Snapchat|TikTok|WhatsApp/i.test(navigator.userAgent), isAndroid = /Android/i.test(navigator.userAgent);
function installState() { if (DEMO) return 'desktop'; if (standalone) return 'done'; if (inApp) return 'inapp'; if (bip) return 'prompt'; if (isIOS) return 'ios'; if (isAndroid) return 'android'; return 'desktop'; }
function installCard(where) {                       // where: invite | today | sent | acct
  const st = installState(), reg = !!(S && S.cid);
  if (st === 'done') return where === 'acct' ? '<p class="dim">' + I('check') + ' «زنها» مثبّت على هذا الجهاز.</p>' : '';
  if ((where === 'today' || where === 'sent') && (st === 'desktop' || (S.instLater && now() - S.instLater < 7 * 86400000))) return '';
  const later = where === 'today' || where === 'sent' ? ' <button class="link" data-act="instLater">لاحقاً</button>' : '';
  let b;
  if (st === 'prompt') b = '<b>ثبّت «زنها» على جوالك</b><br>يفتح بلمسة من الشاشة الرئيسية كأي تطبيق، وتصلك الإشعارات.<br><button class="btn sm" data-act="install" style="margin-top:8px">' + I('plusSq') + ' تثبيت «زنها»</button>' + later;
  else if (st === 'ios') b = '<b>ثبّت «زنها» على آيفون</b><ol class="steps"><li>اضغط زر المشاركة ' + I('share') + ' في Safari</li><li>اختر «إضافة إلى الشاشة الرئيسية» ' + I('plusSq') + '</li><li>افتح «زنها» من أيقونته</li></ol>'
    + (where === 'invite' ? 'ثم اضغط «لديّ رابط دعوة» وألصق رمز دعوتك:<br><button class="btn sm sec" data-act="copyInv" style="margin-top:6px">' + I('copy') + ' نسخ رمز الدعوة</button>'
      : reg ? 'آيفون يفصل بيانات التطبيق المثبّت عن Safari، فانقل حسابك إليه برمز:<br><button class="btn sm sec" data-act="xferNew" style="margin-top:6px">' + I('phone') + ' إنشاء رمز النقل</button>' : '') + later;
  else if (st === 'android') b = '<b>ثبّت «زنها» على جوالك</b><br>من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».' + later;
  else if (st === 'inapp') b = '<b>افتح «زنها» في المتصفح</b><br>أنت داخل متصفح تطبيق آخر. افتح الرابط في Chrome أو Safari لتتمكن من التثبيت والإشعارات.' + (where === 'invite' ? '<br><button class="btn sm sec" data-act="copyLink" style="margin-top:6px">' + I('copy') + ' نسخ الرابط</button>' : '') + later;
  else b = 'يمكنك تثبيت «زنها» على الكمبيوتر من زر التثبيت في شريط العنوان.';
  return '<div class="banner info inst">' + I('phone') + '<span>' + b + '</span></div>';
}
function copyText(t, ok) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast(ok)).catch(() => { window.prompt('انسخ:', t); }); }
// ---------- نقل الحساب إلى تطبيق مثبّت أو جوال آخر: حزمة مشفّرة بمفتاح عشوائي داخل الرمز، تُرفع للمحطة 15 دقيقة وتُستعمل مرة واحدة
const XPRE = 'HX1-', xferParse = (c) => { const m = /HX1-([A-Za-z0-9_-]{16})([A-Za-z0-9_-]{22})/.exec(String(c || '').replace(/\s+/g, '')); return m ? { id: m[1], key: m[2] } : null; };
async function xferNew() {
  const id = HXC.b64u(crypto.getRandomValues(new Uint8Array(12))), raw = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const st = JSON.parse(JSON.stringify(S)); delete st.pushEp; delete st.pushAt; delete st.xferId; st.chat = false;
  const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(st)));
  const j = await api('POST', '/v1/xfer', { id, blob: { iv: HXC.b64u(iv), c: HXC.b64u(c) } });
  S.xferId = id; save(); return { code: XPRE + id + HXC.b64u(raw), exp: j.exp * 1000 };
}
async function xferImport(code) {
  const x = xferParse(code); if (!x) throw new Error('رمز النقل غير صحيح. انسخه كاملاً كما ظهر.');
  let r; try { r = await fetch(API + '/v1/xfer/' + x.id, { cache: 'no-store' }); } catch (e) { throw new Error('لا اتصال بالإنترنت.'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'تعذّر النقل');
  const k = await crypto.subtle.importKey('raw', HXC.unb64u(x.key), 'AES-GCM', false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: HXC.unb64u(j.blob.iv) }, k, HXC.unb64u(j.blob.c)).catch(() => { throw new Error('رمز النقل غير صحيح.'); });
  S = Object.assign(fresh(), JSON.parse(dec.decode(pt))); S.chat = false; S.day = TODAY; mkData();
}
async function xferDone() {                         // الحساب انتقل: يُمسح من هنا (بلا فصله من المحطة) ويتوقف الإشعار لهذا المتصفح
  clearInterval(V.timer); clearInterval(V.xt);
  try { const reg = swReg && await swReg, sub = reg && await reg.pushManager.getSubscription(); if (sub) { if (S && S.ident) await api('POST', '/v1/push/unsub', { ep: sub.endpoint }).catch(() => { }); await sub.unsubscribe(); } } catch (e) { }
  try { localStorage.removeItem(KEY); } catch (e) { }
  S = null; K = null; sheet = null; V.screen = 'moved'; render();
}
// 2.43 نسخة احتياطية مشفّرة تلقائية: مفتاح عشوائي على الجوال يصل الأخصائي وحده (رسالة bk طرفاً لطرف) ومعه رمز الاسترجاع،
// والمحطة لا تحفظ إلا النص المشفّر وبصمة الرمز. ترفع بعد أي تغيير بحد أقصى مرة كل 10 دقائق، ويُعاد إرسال المفتاح أسبوعياً.
const BK_GAP = 10 * 60000, BK_RESEND = 7 * 86400000;
async function bkTick(force) {
  if (DEMO || !S || !K || !S.cid || S.removed || S.req !== 'approved' || V.bkBusy) return 0; V.bkBusy = true;
  try {
    if (!S.bk) { const rnd = () => HXC.b64u(crypto.getRandomValues(new Uint8Array(32))); S.bk = { k: rnd(), r: rnd() }; save(); }
    if (!S.bk.sent || now() - S.bk.sent > BK_RESEND) { S.bk.sent = now(); send({ t: 'bk', k: S.bk.k, r: S.bk.r }); }
    if (!force && now() - (S.bk.at || 0) < BK_GAP) return 0;
    const st = JSON.parse(JSON.stringify(S)); delete st.pushEp; delete st.pushAt; delete st.xferId; st.chat = false; st.bk = { k: S.bk.k, r: S.bk.r };
    const txt = JSON.stringify(st), dg = async (t) => HXC.b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(t)))), h = await dg(txt);
    if (h === S.bk.h) { S.bk.at = now(); return 0; }
    const iv = crypto.getRandomValues(new Uint8Array(12)), key = await crypto.subtle.importKey('raw', HXC.unb64u(S.bk.k), 'AES-GCM', false, ['encrypt']);
    const c = HXC.b64u(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(txt))));
    await api('POST', '/v1/cbk/put', { iv: HXC.b64u(iv), c, rh: await dg('cbk.' + S.bk.r) });
    S.bk.at = now(); S.bk.h = h; save(); return 1;
  } catch (e) { if (S && S.bk && e && (e.code === 'rate' || e.code === 'big')) S.bk.at = now(); return 0; } finally { V.bkBusy = false; }
}
async function bkRestore(cid, r, k) {               // 2.44 جوال جديد: النسخة من المحطة ← تُفك بالمفتاح اللي في الرابط (ما بيوصلش المحطة) ← رمز دخول جديد للجوال ده
  V.screen = 'boot'; V.retry = false; render();
  try {
    let res; try { res = await fetch(API + '/v1/cbk/get', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cid, r }) }); } catch (e) { throw new Error('لا اتصال بالإنترنت. افتح الرابط تاني لما النت يرجع.'); }
    const j = await res.json().catch(() => ({})); if (!res.ok) throw new Error(j.error || 'تعذّر الاسترجاع');
    const key = await crypto.subtle.importKey('raw', HXC.unb64u(k), 'AES-GCM', false, ['decrypt']);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: HXC.unb64u(j.iv) }, key, HXC.unb64u(j.c)).catch(() => { throw new Error('رابط الاسترجاع غير صحيح. اطلب رابطاً جديداً من أخصائيك.'); });
    const st = JSON.parse(dec.decode(pt)); if (st.cid !== cid) throw new Error('رابط الاسترجاع غير صحيح.');
    S = Object.assign(fresh(), st); S.chat = false; S.day = TODAY; S.bk = { k: st.bk.k, r: st.bk.r, sent: 0 }; mkData();
    V.xfer = true; V.restored = true; V.screen = 'pin'; V.pin = V.pin1 = ''; V.err = ''; render();
  } catch (e) { V.err = e.message; V.screen = 'start'; render(); }
}
function notify(t, b) { toast(t); try { if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification(t, { body: b || '', icon: '/icon.png', lang: 'ar', dir: 'rtl' }); } catch (e) { } }
function handle(p) {
  if (p.t === 'grp' || p.t === 'grpx') return zcIn(p);
  if (p.t === 'status') {
    if (p.st === 'approved') { S.req = 'approved'; S.code = String(p.code || ''); if (p.dname) S.dname = p.dname; if (p.dph !== undefined) S.dph = okPh(p.dph); notify('اعتمدك ' + S.dname, 'خطتك قيد الإعداد'); }
    else if (p.st === 'changes') { S.req = 'changes'; S.reqMsg = String(p.msg || ''); notify(S.dname + ' طلب تعديلاً', S.reqMsg); }
    else if (p.st === 'rejected') { S.req = 'rejected'; }
    return true;
  }
  if (p.t === 'plan' && p.plan && Array.isArray(p.plan.days) && p.plan.days.length) {
    const pl = p.plan; S.pm = { sys: pl.sys || 'ex', kcal: pl.kcal, pro: pl.pro, cho: pl.cho, fat: pl.fat, water: pl.water, dayNames: pl.dayNames, groups: pl.groups, recipes: pl.recipes && typeof pl.recipes === 'object' ? pl.recipes : {}, ready: pl.ready && typeof pl.ready === 'object' ? { id: String(pl.ready.id || ''), name: String(pl.ready.name || '').slice(0, 80) } : null };
    S.work = cleanWork(pl.work); S.lib = cleanLib(pl.lib); S.shop = cleanShop(pl.shop); if (!S.work && S.pt === 'work') S.pt = 'meals'; if (S.shopSig !== JSON.stringify(S.shop)) { S.shopSig = JSON.stringify(S.shop); S.shopOk = {}; }
    const oldPlan = S.plan; S.plan = JSON.parse(JSON.stringify(pl.days)); if (oldPlan) remapLogs(oldPlan, S.plan); S.pv = +p.v || 1; mkData(); S.wm = String(pl.wm || '').slice(0, 80); setGate(pl.gate); if (S.req !== 'approved') S.req = 'approved';
    foodsOf('no').forEach((f) => { if (foodInPlan(f)) applyDislike(f); });
    const first = S.screen !== 'app'; S.screen = 'app'; if (first) S.tab = 'today'; if (!S.planAt) S.planAt = now(); remSync();
    notify(first ? 'وصلت خطتك من ' + S.dname : 'وصلت خطتك المحدَّثة (الإصدار ' + S.pv + ')', 'افتح «زنها» لترى يومك'); return true;
  }
  if (p.t === 'lib' && Array.isArray(p.lib)) { S.lib = cleanLib(p.lib); return true; }
  if (p.t === 'msg' && p.text) {
    S.msgs.push(Object.assign({ from: 'd', t: String(p.text).slice(0, 2000), ts: p.ts || now() }, p.vo && window.HXV && HXV.clean(p.vo) ? { vo: HXV.clean(p.vo) } : {}, /^[a-z]\d{2}$/.test(String(p.sk || '')) ? { sk: String(p.sk) } : window.HXSK && HXSK.okImg(p.ski) ? { ski: p.ski } : {})); S.msgs = S.msgs.slice(-300);
    if (S.chat && !document.hidden) readReceipt(); else { S.unreadC++; notify('رسالة من ' + S.dname, String(p.text).slice(0, 80)); }
    return true;
  }
  if (p.t === 'health') {
    if (p.ok) { S.p.cond = (p.cond || []).slice(); S.p.allg = (p.allg || []).slice(); toast('اعتمد أخصائيك تعديل حالتك الصحية.'); } else toast('لم يعتمد أخصائيك تعديل الحالة الصحية — راسله للتفاصيل.');
    S.pending = []; return true;
  }
  if (p.t === 'chal' && p.prog && Array.isArray(p.prog.weeks) && p.prog.weeks.length) {
    const pr = JSON.parse(JSON.stringify(p.prog)); S.chLogo = S.chLogo || {}; if (typeof pr.logo === 'string' && pr.logo.length < 400000 && /^data:image\/(png|jpeg);base64,/.test(pr.logo)) S.chLogo[pr.id] = pr.logo; delete pr.logo; S.chal = pr;
    const ls = hList(); pr.weeks.forEach((w) => w.goals.forEach((g) => { if (g.h !== 'plan' && HB(g.h) && ls.indexOf(g.h) < 0) ls.push(g.h); })); S.habits = ls;
    notify('🏆 تحدٍّ جديد من ' + (pr.dname || S.dname), pr.weeks[0].title); return true;
  }
  if (p.t === 'chalx') { S.chal = null; return true; }
  if (p.t === 'kit') return kzIn(p);
  if (p.t === 'pcm' && p.id) { const ph = (S.photos || []).find((x) => x.id === p.id); if (ph) { ph.cm = String(p.text || '').slice(0, 300); notify('علّق أخصائيك على صورة وجبتك', ph.cm); return true; } return false; }
  if (p.t === 'appt' && Array.isArray(p.list)) { S.appts = p.list.slice(0, 8).filter((a) => a && /^\d{4}-\d{2}-\d{2}$/.test(a.d)).map((a) => ({ id: String(a.id).slice(0, 30), d: a.d, t: String(a.t || '').slice(0, 5), type: String(a.type || 'متابعة').slice(0, 40), mode: String(a.mode || '').slice(0, 20), conf: a.conf || '' })); S.replyAt = /^\d{2}:\d{2}$/.test(p.reply || '') ? p.reply : '';
    S.apRem = p.rem === 0 ? { off: 1 } : p.rem && /^\d{2}:\d{2}$/.test(p.rem.t || '') ? { d: Math.max(0, Math.min(2, +p.rem.d || 0)), t: p.rem.t } : null; remSync(true); return true; }      // 2.24 ميعاد التذكير يحدده الأخصائي (عام أو لهذا العميل)
  if (p.t === 'pts') { S.pts = { on: !!p.on, total: +p.total || 0, per: p.per === 'm' ? 'm' : 'w', r: p.r || {}, cap: +p.cap || 0, rewards: Array.isArray(p.rewards) ? p.rewards.slice(0, 8) : [], ref: String(p.ref || '').slice(0, 12), refs: Array.isArray(p.refs) ? p.refs.slice(0, 50).map(String) : [], refTxt: String(p.refTxt || '').slice(0, 160), refDays: +p.refDays || 90 }; return true; }
  if (p.t === 'rwd' && p.n) { const n = String(p.n).slice(0, 60), cert = /شهادة/.test(n); S.rwds = (S.rwds || []).concat([{ n, p: +p.p || 0, at: now() }]).slice(-20);
    if (cert) { const c = { id: 'r' + now().toString(36), pid: 'pts', w: 98, title: 'جمع ' + (+p.p || 0) + ' نقطة التزام ' + (p.per === 'm' ? 'هذا الشهر' : 'هذا الأسبوع'), lines: [], at: now(), name: String(S.p.name || '').trim(), sex: S.p.sex, dname: S.dname, clinic: '', phrase: PHRASES[now() % PHRASES.length] }; S.ach = (S.ach || []).concat([c]); setTimeout(() => celebrateAch(c), 80); }
    notify('🏅 مكافأة جديدة من أخصائيك', n); return true; }
  if (p.t === 'supp' && Array.isArray(p.list)) { S.supps = p.list.slice(0, 20).map((x) => ({ n: String(x.n || '').slice(0, 60), k: x.k === 'h' ? 'h' : 's', dose: String(x.dose || '').slice(0, 120), note: String(x.note || '').slice(0, 120), warn: String(x.warn || '').slice(0, 160) })); notify('💊 رشّح لك أخصائيك مكملات', S.supps.map((x) => x.n).join('، ')); return true; }
  if (p.t === 'prof') { if (p.dname) S.dname = String(p.dname).slice(0, 60); S.dph = okPh(p.dph); if (p.pf !== undefined) S.dpf = okPf(p.pf); return true; }      // 2.35: ملف الأخصائي (تخصص، متابعة، مكان، نبذة، صفحات، وجوال لو اختار)      // صورة الأخصائي (زنها Pro 1.42)
  if (p.t === 'sub') { const D = (x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x || '')); S.sub = p.on && D(p.end) ? { st: ['active', 'paused', 'stopped'].includes(p.st) ? p.st : 'active', end: p.end, left: Math.max(0, Math.min(3650, +p.left || 0)), frz: p.frz && D(p.frz.from) && D(p.frz.to) ? { from: p.frz.from, to: p.frz.to } : null } : null; return true; }      // 2.79 حالة اشتراكي (تواريخ بس، من غير مبالغ)
  if (p.t === 'gate') { setGate(p.on ? { on: 1, hour: p.hour } : null); return true; }
  if (p.t === 'read') { S.msgs.forEach((m) => { if (m.from === 'c' && m.ts <= p.upTo) m.read = true; }); return true; }
  if (p.t === 'msgdel') { const m = S.msgs.find((x) => x.from === 'd' && x.ts === p.ts); if (m) { m.del = 1; m.t = ''; delete m.vo; delete m.doc; } return true; }   // 1.09 حذف الأخصائي لرسالته
  return false;
}
function readReceipt() { S.unreadC = 0; const last = S.msgs.filter((m) => m.from === 'd').slice(-1)[0]; if (last && !last.rr) { last.rr = 1; send({ t: 'read', upTo: last.ts }); } }
let logT = {}; function queueLog(k) { clearTimeout(logT[k]); logT[k] = setTimeout(() => sendLog(k), 2500); }
function sendLog(k) {
  const L = S.log[k]; if (!L || !S.plan) return; const dow = new Date(k + 'T12:00:00').getDay(), day = S.plan[dow % S.plan.length]; let n = 0, done = 0;
  day.slots.forEach((s, si) => s.lines.forEach((l, li) => { n++; if (L.ck[si + '_' + li]) done++; }));
  send({ t: 'log', d: k, dow, pv: S.pv, ck: L.ck, sw: L.sw, note: L.note, skip: L.skip, water: L.water, wp: L.wp || {}, pl: plStat(k), done, n, h: L.h || {}, hs: hList(), off: L.off || {}, offT: L.offT || '', sub: L.sub || 0, ai: (L.ai || []).map((x) => ({ t: x.t, kcal: x.kcal, p: x.p, c: x.c, f: x.f, src: x.src, est: x.est })), ex: typeof z9Ex === 'function' ? z9Ex(L, dow) : {} });      // 1.28: ما أُضيف بمساعد الطعام (تقديري)
}

// ---- 0.49: «تسجيل اليوم» في 30 ثانية: زر الالتزام الكامل، الماء، المشي، وما خرج عن النظام، ثم «أرسل تسجيل اليوم»
const OFF = [['sweets', '🍰 حلويات'], ['out', '🍔 أكل من الخارج'], ['extra', '🍽 وجبة زيادة'], ['drinks', '🥤 مشروبات محلّاة'], ['sym', '🤒 تعب أو أعراض'], ['change', '✏️ أريد تعديل النظام']];
const WALK_MIN = [15, 30, 45, 60], WALK_STEPS = [3000, 5000, 8000, 10000];
function dayLogCard(d) {
  const L = dl(d), H = L.h || {}, off = L.off || {}, [done, n] = itemsOfDay(d), pct = n ? Math.round(done / n * 100) : 0, chip = (act, v, on, t) => '<button class="chip' + (on ? ' on' : '') + '" data-act="' + act + '" data-v="' + v + '" aria-pressed="' + !!on + '">' + t + '</button>';
  return '<section class="card stack daylog" id="daylog"><div class="row" style="justify-content:space-between"><h3>' + I('check') + ' تسجيل اليوم</h3><span class="dim">التزامك ' + pct + '%</span></div>'
    + '<button class="btn full' + (pct === 100 ? ' sec' : '') + '" data-act="allDay">' + I('check') + (pct === 100 ? ' التزمت باليوم كله ✓' : ' التزمت باليوم كله') + '</button><p class="dim">أو علّم الوجبات واحدة واحدة أعلاه، واكتب الاستثناءات فقط.</p>'
    + '<div class="lrow"><b>💧 الماء</b><span><b id="wv">' + (L.water || 0) + '</b> من ' + hWaterGoal() + ' أكواب</span><button class="btn sm sec" data-act="wEdit">عدّل</button></div>'
    + '<div class="lblk"><b>🚶 المشي أو الرياضة</b><div class="chips">' + WALK_MIN.map((m) => chip('walkMin', m, +H.walkMin === m, m + ' دقيقة')).join('') + '</div><div class="chips">' + WALK_STEPS.map((m) => chip('walkSteps', m, +H.steps === m, (m / 1000) + ' آلاف خطوة')).join('') + '</div>'
    + '<div class="row lin"><label>دقائق<input class="inp" type="text" inputmode="numeric" data-numf="1" data-wk="walkMin" value="' + (H.walkMin || '') + '"></label><label>خطوات<input class="inp" type="text" inputmode="numeric" data-numf="1" data-wk="steps" value="' + (H.steps || '') + '"></label><label>متر<input class="inp" type="text" inputmode="numeric" data-numf="1" data-wk="walkM" value="' + (H.walkM || '') + '"></label></div></div>'
    + '<div class="lblk"><b>📝 خارج النظام اليوم (اختياري)</b><div class="chips">' + OFF.map((o) => chip('off', o[0], off[o[0]], o[1])).join('') + '</div>'
    + (Object.keys(off).length || L.offT ? '<textarea class="inp" id="offT" rows="2" maxlength="500" placeholder="ماذا أكلت؟ أو ما الأعراض؟ أو ما التعديل الذي تريده؟">' + esc(L.offT || '') + '</textarea>' : '') + '</div>'
    + '<button class="btn full' + (L.sub ? ' sec' : '') + '" data-act="subDay">' + I('send') + (L.sub ? ' أُرسل تسجيل اليوم ✓ (أرسل التحديث)' : ' أرسل تسجيل اليوم لأخصائيك') + '</button></section>';
}
// ---- 0.51: «يوم واحد في كل مرة» (يفعّله الأخصائي لكل عميل): جدول اليوم يُفتح بعد إرسال تسجيل أمس، أو تلقائياً في ساعة محددة
function setGate(g) { const on = g && g.on; S.gate = on ? { on: 1, h: Math.min(20, Math.max(6, +g.hour || 12)), from: (S.gate && S.gate.from) || dkey(new Date()) } : null; }
function yKey() { return dkey(new Date(now() - 864e5)); }
function gateOpen() {
  const g = S.gate; if (!g || !S.plan) return true; const y = yKey(), L = S.log[y];
  return y < g.from || !!(L && L.sub) || new Date(now()).getHours() >= g.h;
}
function gateCard() {
  return '<section class="card stack gatec"><div class="gl">🔒</div><h2>جدول اليوم ينتظر تسجيل أمس</h2><p class="mut">أرسل لأخصائيك كيف كان يومك أمس ليُفتح جدول اليوم. ثوانٍ فقط.</p>'
    + '<button class="btn full" data-act="yAll">' + I('check') + ' التزمت بأمس كله</button><button class="btn sec full" data-act="ySub">' + I('send') + ' أرسل أمس كما سجّلته</button>'
    + '<p class="dim">إن نسيت، يُفتح جدول اليوم تلقائياً الساعة ' + S.gate.h + ':00.</p></section>';
}
function logNow(d) { const k = dateFor(d); clearTimeout(logT[k]); sendLog(k); save(); }

// ---- 0.52: «المتوفر عندي هذا الأسبوع» لكل وجبة (الأخصائي يولّد منه)، و«أكمل ملفك» بعد 3 أيام (الاستمارة على مرحلتين)
const PCATS = [['بروتين', [1, 2, 3, 4, 5, 6, 7, 8]], ['نشويات', [0]], ['خضار', [9]], ['فاكهة', [10]], ['دهون', [11]]];
const panCats = () => (S.cat && S.cat.fcats ? foodCats() : PCATS);
const panMeals = () => MEALS.filter((m) => ['B', 'L', 'D', 'S'].includes(m[0]));
const fHid = () => { const h = S.cat && S.cat.form && S.cat.form.hideF; return new Set(Array.isArray(h) ? h : []); };      // 2.04 أصناف أخفاها الأخصائي من الاختيار (تبقى في الخطة والبدائل)
function panDue() { const P = S.pantry; return !P || !P.at || now() - P.at > 7 * 864e5; }
function panCard(waiting) {
  if (!S.cat || !(DATA.foods || []).length || (!waiting && !S.plan) || !panDue()) return '';
  return '<section class="card stack pancard"><h3>🛒 ' + (S.pantry && S.pantry.at ? 'حدّث قائمة المتوفر لهذا الأسبوع' : 'ما المتوفر عندك من الأكل؟') + '</h3><p class="mut">اختر لكل وجبة ما عندك أو تقدر توفّره، فيبني أخصائيك جدولك منه. دقيقتان' + (S.pantry && S.pantry.at ? '، وقائمة الأسبوع الماضي محفوظة: غيّر الفرق فقط.' : '.') + '</p><button class="btn full" data-act="panGo">ابدأ</button></section>';
}
function scrPantry() {
  const ms = panMeals(), i = Math.min(V.pan, ms.length - 1), m = ms[i], P = V.panD, sel = P[m[0]] = P[m[0]] || {}, cats = panCats(), ci = Math.min(V.panC || 0, cats.length - 1), q = (V.panQ || '').trim();
  const hf = fHid(), list = DATA.foods.filter((f) => !hf.has(f[0]) && (q ? f[0].includes(q) : cats[ci][1].includes(f[1])));
  const snackOff = m[0] === 'S' && P.noS, need = panNeed(m[0]);
  const grid = snackOff ? '<div class="banner info">' + I('check') + '<span>لن تُضاف وجبة سناك إلى جدولك.</span></div>' : '<div class="tabs" role="tablist">' + cats.map((c, j) => '<button class="' + (j === ci && !q ? 'on' : '') + '" data-act="panC" data-v="' + j + '">' + esc(c[0]) + '</button>').join('') + '</div>'
    + '<label class="srch">' + I('sparkle') + '<input id="panQ" data-panq="1" placeholder="ابحث عن صنف…" value="' + esc(V.panQ || '') + '"></label>'
    + '<div class="fgrid">' + list.slice(0, 80).map((f) => { const st = sel[f[0]]; return '<button class="food ' + (st === 'h' ? 'love' : st === 'c' ? 'can' : '') + '" data-act="panF" data-v="' + esc(f[0]) + '" aria-pressed="' + !!st + '">' + (st === 'h' ? I('check') + ' ' : st === 'c' ? '◐ ' : '') + esc(f[0]) + '</button>'; }).join('') + '</div>';
  const n = Object.keys(sel).length;
  return '<div class="scr pan"><div class="scroll"><div class="stack"><div class="row" style="justify-content:space-between"><span class="dim">' + (i + 1) + ' من ' + ms.length + '</span><button class="btn sm sec" data-act="panX">إغلاق</button></div><div class="prog"><i style="width:' + Math.round((i + 1) / ms.length * 100) + '%"></i></div>'
    + '<h2>' + I(m[2]) + ' ' + m[1] + ': ما المتوفر عندك؟</h2><p class="mut">المس الصنف مرة = ✓ متوفر عندي، مرتين = ◐ أقدر أوفّره، ثالثة = إلغاء.</p>'
    + (m[0] === 'S' ? '<button class="chip' + (P.noS ? ' on' : '') + '" data-act="panNoS" aria-pressed="' + !!P.noS + '">🚫 لا أريد سناك</button>' : '')
    + grid + '<p class="dim">اخترت ' + n + ' صنفاً' + (need ? ' • ' + need : '') + '</p></div></div>'
    + '<div class="foot"><button class="btn sec" data-act="panB"' + (i ? '' : ' disabled') + '>السابق</button><button class="btn" data-act="panN"' + (need ? ' disabled' : '') + '>' + (i === ms.length - 1 ? 'أرسل لأخصائيك' : 'التالي') + '</button></div></div>';
}
function panNeed(t) {                                 // حد أدنى حتى لا يكرر الجدول نفس الصنف: مصدر بروتين (ونشوية للفطور والغداء)
  const P = V.panD, sel = P[t] || {}; if (t === 'S') return P.noS || Object.keys(sel).length ? '' : 'اختر صنفاً واحداً على الأقل أو «لا أريد سناك»';
  if (S.cat && S.cat.fcats) return Object.keys(sel).length >= 2 ? '' : 'اختر صنفين على الأقل';
  const g = (n) => (DATA.foods.find((f) => f[0] === n) || [])[1], ks = Object.keys(sel), pr = ks.filter((n) => g(n) >= 1 && g(n) <= 8).length, st = ks.filter((n) => g(n) === 0).length;
  return pr < 1 ? 'اختر مصدر بروتين واحداً على الأقل' : st < 1 && t !== 'D' ? 'اختر نشوية واحدة على الأقل' : '';
}
const PF = [
  { k: 'waist', t: 'محيط خصرك (سم)', h: 'بشريط القياس عند مستوى السُّرة، واقفاً ومسترخياً، بعد الزفير. اختياري.', type: 'num' },
  { k: 'job', t: 'طبيعة عملك', one: ['عمل مكتبي (جلوس طويل)', 'حركة متوسطة (تدريس، مبيعات…)', 'عمل بدني شاق', 'طالب/ة', 'ربة منزل', 'لا أعمل حالياً', 'ورديات ليلية'] },
  { k: 'nat', t: 'جنسيتك', one: ['مصري/ة', 'سعودي/ة', 'أخرى'], other: 'natT' },
  { k: 'mar', t: 'الحالة الاجتماعية', one: ['أعزب/عزباء', 'متزوج/ة', 'مطلق/ة', 'أرمل/ة'] },
  { k: 'vit', t: 'هل عندك نقص في فيتامين أو أنيميا؟', many: ['نقص فيتامين د', 'نقص فيتامين ب12', 'أنيميا / نقص حديد', 'لا أعرف', 'لا يوجد'], other: 'vitT' },
  { k: 'tr', t: 'هل تتمرن؟', one: ['نعم', 'لا'] },
  { k: 'trT', t: 'نوع تمرينك', many: ['مشي سريع', 'جري', 'حديد / جيم', 'سباحة', 'كرة', 'يوجا / بيلاتس', 'دراجة', 'أخرى'], when: (a) => a.tr === 'نعم' },
  { k: 'trD', t: 'أيام التمرين', days: 1, when: (a) => a.tr === 'نعم' },
  { k: 'trM', t: 'مدة التمرين', one: ['20 دقيقة', '30 دقيقة', '45 دقيقة', '60 دقيقة', '90 دقيقة'], when: (a) => a.tr === 'نعم' },
  { k: 'fol', t: 'كيف تحب المتابعة؟', one: ['أونلاين', 'في العيادة'] },
  { k: 'ch', t: 'المتابعة الأونلاين عن طريق', many: ['مكالمة', 'فيديو', 'شات'], when: (a) => a.fol === 'أونلاين' }
];
function pfDue() { return S.plan && !(S.prof && S.prof.at) && S.planAt && now() - S.planAt >= 3 * 864e5; }
function pfCard() { return pfDue() ? '<section class="card stack pancard"><h3>📋 أكمل ملفك (دقيقتان)</h3><p class="mut">أسئلة قليلة تساعد أخصائيك يضبط خطتك أكثر: الخصر، طبيعة عملك، التمرين، وطريقة المتابعة.</p><button class="btn full" data-act="pfGo">ابدأ</button></section>' : ''; }
const pfQs = (a) => PF.filter((q) => !q.when || q.when(a));
function scrProf() {
  const a = V.pfA, qs = pfQs(a), i = Math.min(V.pf, qs.length - 1), q = qs[i], v = a[q.k];
  let body = '';
  if (q.type === 'num') body = '<input class="inp" id="pfNum" inputmode="decimal" data-numf="1" placeholder="مثال: 92" value="' + esc(v || '') + '">';
  else if (q.days) body = '<div class="chips">' + DATA.dayNames.map((d, j) => '<button class="chip' + ((v || []).includes(j) ? ' on' : '') + '" data-act="pfDay" data-v="' + j + '">' + esc(d) + '</button>').join('') + '</div>';
  else body = '<div class="rqopts">' + (q.one || q.many).map((o) => { const on = q.many ? (v || []).includes(o) : v === o; return '<button class="rqo' + (on ? ' on' : '') + '" role="' + (q.many ? 'checkbox' : 'radio') + '" aria-checked="' + on + '" data-act="pfO" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>' + (q.other ? '<input class="inp" id="pfOther" placeholder="اكتب إن كان غير ذلك (اختياري)" value="' + esc(a[q.other] || '') + '">' : '');
  return '<div class="scr rq"><div class="scroll"><div class="stack"><div class="row" style="justify-content:space-between"><span class="dim stepk">سؤال ' + (i + 1) + ' من ' + qs.length + '</span><button class="btn sm sec" data-act="pfX">لاحقاً</button></div><div class="prog"><i style="width:' + Math.round((i + 1) / qs.length * 100) + '%"></i></div>'
    + '<h2>' + esc(q.t) + '</h2>' + (q.h ? '<p class="mut">' + esc(q.h) + '</p>' : '') + body + '</div></div><div class="foot"><button class="btn sec" data-act="pfB"' + (i ? '' : ' disabled') + '>السابق</button><button class="btn" data-act="pfN">' + (i === qs.length - 1 ? 'أرسل لأخصائيك' : 'التالي') + '</button></div></div>';
}
function pfKeep() { const a = V.pfA, n = $('#pfNum'), o = $('#pfOther'), qs = pfQs(a), q = qs[Math.min(V.pf, qs.length - 1)]; if (n) { const x = parseFloat(numOnly(n.value)); if (x > 30 && x < 300) a[q.k] = Math.round(x * 2) / 2; else delete a[q.k]; } if (o && q.other) a[q.other] = o.value.trim().slice(0, 80); }

// ---- 0.53: قياس الأسبوع (الوزن والخصر وصورة الإنبودي والتحاليل)، وصورة التقدم كل أسبوعين بموافقة منفصلة للنشر، و«صفحتي الصحية»
const WKD = 7 * 864e5, BDD = 28 * 864e5;                    // 0.82: صورة التقدم كل شهر (28 يوماً)
const lastOf = (a) => (a && a.length ? a[a.length - 1].ts : 0);
function wkBase() { return lastOf(S.checks) || S.planAt || 0; }
// ---- 0.82: موعد قياس أسبوعي يحدده العميل (يوم وساعة)، وتذكير شهري بالصورة، وزر تأجيل مع سبب يصل الأخصائي
const MQ_REASONS = ['مسافر', 'متعب أو مريض', 'ظرف خاص', 'الميزان غير متاح', 'نسيت', 'غير ذلك'];
const mqSet = () => !!(S.mq && S.mq.d >= 0 && S.mq.d <= 6 && /^\d{1,2}:\d{2}$/.test(S.mq.t || ''));
function mqOcc(from) {                                   // آخر موعد أسبوعي ≤ from
  const f = new Date(from), [h, m] = S.mq.t.split(':').map(Number), d = new Date(f.getFullYear(), f.getMonth(), f.getDate(), h, m, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() - S.mq.d + 7) % 7)); if (d.getTime() > from) d.setDate(d.getDate() - 7); return d.getTime();
}
function mqNext(from) { const o = mqOcc(from); if (o >= from) return o; const d = new Date(o); d.setDate(d.getDate() + 7); return d.getTime(); }
const mqSnz = (k) => { const z = S.mqSn && S.mqSn[k]; return z && now() < z.until ? z : null; };
const mqFmt = (t) => new Date(t).toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'short' });
function wkDue() {
  if (!S.plan || !S.planAt || mqSnz('w')) return false;
  if (mqSet()) { const o = mqOcc(now()); return o > S.planAt && o - lastOf(S.checks) >= 2 * 864e5; }
  return now() - wkBase() >= WKD - 12 * 36e5;
}
function bdDue() { if (!S.plan || !S.planAt || mqSnz('b') || (S.bdSnooze && now() - S.bdSnooze < 3 * 864e5)) return false; return now() - (lastOf(S.bodies) || S.planAt - BDD) >= BDD; }
function mqEdit(U, saveAct) {                              // أداة اختيار اليوم والساعة (في التهيئة وفي صفحتي الصحية)
  const hrs = []; for (let h = 5; h <= 23; h++) { hrs.push(String(h).padStart(2, '0') + ':00'); if (h < 23) hrs.push(String(h).padStart(2, '0') + ':30'); }
  return '<div class="chips">' + DATA.dayNames.map((n, i) => '<button class="chip' + (U.d === i ? ' on' : '') + '" data-act="mqD" data-v="' + i + '" aria-pressed="' + (U.d === i) + '">' + esc(n) + '</button>').join('') + '</div>'
    + '<div class="row" style="margin-top:8px"><label class="dim" for="mqT">الساعة</label><select class="inp" id="mqT" data-mqt="1">' + hrs.map((x) => '<option value="' + x + '"' + (U.t === x ? ' selected' : '') + '>' + hm12(x) + '</option>').join('') + '</select>' + (saveAct ? '<button class="btn sm" data-act="' + saveAct + '">حفظ الموعد</button>' : '') + '</div>';
}
function wkCard() {
  if (!S.plan || !S.planAt) return ''; const z = mqSnz('w');
  if (z) return '<section class="card stack wkc"><h3>⏸ أجّلتَ قياس الأسبوع</h3><p class="mut">سنذكّرك ' + esc(mqFmt(z.until)) + (z.why ? ' • السبب: ' + esc(z.why) : '') + '.</p><button class="btn sec" data-act="wkGo">قِس الآن</button></section>';
  if (V.mqE) return '<section class="card stack wkc"><h3>⏰ موعد قياسك الأسبوعي</h3>' + mqEdit(V.mqE, 'mqSave') + '</section>';
  const nxt = mqSet() ? mqNext(now()) : 0, soon = mqSet() ? (!wkDue() && nxt - now() <= 36 * 36e5 && nxt - now() > 0) : (!wkDue() && now() - wkBase() >= WKD - 36 * 36e5);
  if (soon) return '<section class="card stack wkc"><h3>⏰ غداً موعد قياسك الأسبوعي</h3><p class="mut">قِس على الريق بعد دخول الحمام، بنفس الميزان، وجهّز شريط القياس للخصر.</p></section>';
  if (wkDue()) return '<section class="card stack wkc"><h3>⚖ قياس الأسبوع</h3><p class="mut">الوزن، والخصر إن أحببت، وصورة الإنبودي أو التحاليل إن وُجدت. دقيقة واحدة.</p><div class="row"><button class="btn" data-act="wkGo">سجّل قياس الأسبوع</button><button class="btn sec" data-act="postOpen" data-v="w">تأجيل القياس</button></div></section>'
  if (!mqSet() && now() - S.planAt >= 2 * 864e5) return '<section class="card stack mqp"><h3>⏰ حدّد موعد قياسك الأسبوعي</h3><p class="mut">اختر اليوم والساعة المناسبين لك، فنذكّرك على الشاشة كل أسبوع.</p><button class="btn full" data-act="mqEdit">اختر الموعد</button></section>';
  return '';
}
function bdCard() {
  if (!bdDue()) return ''; const first = !(S.bodies || []).length;
  return '<section class="card stack wkc"><h3>📸 ' + (first ? 'صورة البداية' : 'صورة التقدم الشهرية') + '</h3><p class="mut">' + (first ? 'صورة «قبل» الآن تقارنها بعد أسابيع بالفرق الذي لا يظهر في الميزان.' : 'صورة واحدة كل شهر تريك الفرق الذي لا يظهر في الميزان.') + ' اختيارية، وتصل أخصائيك وحده مشفّرة.</p><div class="row"><button class="btn sec" data-act="bdGo">التقط صورة</button><button class="btn sm sec" data-act="postOpen" data-v="b">تأجيل</button></div></section>';
}
function postSheet() {
  const P = V.post || (V.post = { k: 'w', when: 1, why: '' }), t = P.k === 'b' ? 'الصورة الشهرية' : 'قياس الأسبوع';
  return '<p class="mut">لا بأس بالتأجيل. اختر المدة واكتب السبب ليعرف أخصائيك ويساعدك.</p><h3>أجّل ' + t + ' إلى</h3><div class="chips">' + [[1, 'غداً'], [3, 'بعد 3 أيام'], [7, 'الأسبوع القادم']].map((x) => '<button class="chip' + (P.when === x[0] ? ' on' : '') + '" data-act="postWhen" data-v="' + x[0] + '" aria-pressed="' + (P.when === x[0]) + '">' + x[1] + '</button>').join('') + '</div>'
    + '<h3>السبب</h3><div class="chips">' + MQ_REASONS.map((x, i) => '<button class="chip' + (P.why === x ? ' on' : '') + '" data-act="postWhy" data-v="' + i + '" aria-pressed="' + (P.why === x) + '">' + esc(x) + '</button>').join('') + '</div>'
    + '<div class="field"><label for="postNote">ملاحظة بالسبب <span class="dim">(اختياري، تصل أخصائيك)</span></label><textarea class="inp" id="postNote" rows="2" maxlength="200" placeholder="مثال: أنا مسافر حتى الخميس"></textarea></div>'
    + '<button class="btn full" data-act="postGo">أجّل وأخبر أخصائيّ</button>';
}
function scrWk() {
  const x = V.wkD;
  return '<div class="scr"><div class="scroll"><div class="stack"><div class="row" style="justify-content:space-between"><h2>⚖ قياس الأسبوع</h2><button class="btn sm sec" data-act="wkX">إغلاق</button></div>'
    + '<div class="banner info">' + I('check') + '<span>لقراءة صادقة: نفس اليوم والساعة كل أسبوع، على الريق بعد دخول الحمام، وبملابس خفيفة. الخصر عند مستوى السُّرة بعد الزفير.</span></div>'
    + '<div class="field"><label for="wkW">الوزن (كجم) <span class="req">*</span></label><input class="inp" id="wkW" inputmode="decimal" data-numf="1" placeholder="مثال: 84.5" value="' + esc(x.w || '') + '"></div>'
    + '<div class="field"><label for="wkWs">الخصر (سم) — اختياري</label><input class="inp" id="wkWs" inputmode="decimal" data-numf="1" placeholder="مثال: 92" value="' + esc(x.waist || '') + '"></div>'
    + '<p class="dim" style="margin:0">صورة الـInBody والتحاليل بقت في «ملفي الصحي»، كل واحدة في قسمها.</p>' + '</div></div>'
    + '<div class="foot"><button class="btn" data-act="wkSend">أرسل لأخصائيك</button></div></div>';
}
function scrBody() {
  const x = V.bdD;
  return '<div class="scr"><div class="scroll"><div class="stack"><div class="row" style="justify-content:space-between"><h2>📸 صورة التقدم</h2><button class="btn sm sec" data-act="bdX">إغلاق</button></div>'
    + '<div class="banner info">' + I('lock') + '<span>نفس المكان والإضاءة والملابس في كل مرة، من الأمام. تُشفَّر على جوالك وتصل أخصائيك وحده.</span></div>'
    + '<button class="btn sec full" data-act="bdPic">' + I('camera') + (x.img ? ' غيّر الصورة' : ' التقط أو اختر صورة') + '</button>' + (x.img ? '<img class="bdpv" alt="" src="' + x.th + '">' : '')
    + '<label class="consent"><input type="checkbox" id="bdPub"' + (x.pub ? ' checked' : '') + '><span>أوافق أن ينشرها أخصائيي كقصة نجاح <b>بعد إخفاء الوجه وأي بيانات تدل عليّ</b> (اختياري، ويمكنني سحب الموافقة لاحقاً).</span></label></div></div>'
    + '<div class="foot"><button class="btn" data-act="bdSend"' + (x.img ? '' : ' disabled') + '>أرسل لأخصائيك</button></div></div>';
}
// 2.74 (طلب المالك): مؤشر الميزان ثابت مع التاريخ — القياسات بتترتّب بالتاريخ (مش بترتيب الإدخال)، والفرق دايماً عن القياس اللي قبله زمنياً، و«ثابت» لما مفيش تغيير
function chkByDate() { return (S.checks || []).filter((c) => c && c.w != null).slice().sort((a, b) => a.ts - b.ts); }
function wDelta(a, b) { if (a == null || b == null) return '<span></span>'; const d = Math.round((a - b) * 10) / 10; return '<span class="' + (d < 0 ? 'dn' : d > 0 ? 'up' : 'eq') + '" title="عن القياس اللي قبله">' + (d < 0 ? '↓ ' + Math.abs(d) : d > 0 ? '↑ ' + d : '= ثابت') + '</span>'; }
function hpTop() {                                   // «صفحتي الصحية»: صورتي، بياناتي، آخر القياسات وصور التقدم
  const p = S.p, chA = chkByDate(), ch = chA.slice(-6), ch0 = chA.length > 6 ? chA[chA.length - 7] : null, bd = (S.bodies || []).slice(-6), a = (S.prof || {}).a || {};
  const facts = [p.age ? p.age + ' سنة' : '', p.height ? p.height + ' سم' : '', (p.cond || []).join('، '), (p.allg || []).length ? 'حساسية: ' + p.allg.join('، ') : '', a.job || '', a.tr === 'نعم' ? 'أتمرن ' + (a.trD || []).length + ' أيام' : ''].filter(Boolean);
  const rows = ch.map((c, i) => { const prev = i ? ch[i - 1].w : ch0 ? ch0.w : null; return '<div class="hpr"><span>' + new Date(c.ts).toLocaleDateString('ar', { day: 'numeric', month: 'short' }) + '</span><b>' + c.w + ' كجم</b>' + wDelta(c.w, prev) + '<span class="dim">' + (c.waist ? 'خصر ' + c.waist : '') + '</span></div>'; }).join('');
  const nxt = S.planAt ? (mqSet() ? mqFmt(mqSnz('w') ? mqSnz('w').until : mqNext(now())) + ' • ' + hm12(S.mq.t) : new Date(wkBase() + WKD).toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'short' })) : '';
  return '<section class="card stack hp"><div class="row"><button class="hpav" data-act="avPic" aria-label="صورتي">' + (S.avatar ? '<img alt="" src="' + S.avatar + '">' : I('user')) + '</button><div style="flex:1"><h2>صفحتي الصحية</h2><div class="dim">' + esc(facts.join(' • ') || 'بياناتي') + '</div></div></div>'
    + (rows ? '<h3>قياساتي الأسبوعية</h3>' + rows : '<p class="dim">قياسك الأسبوعي يظهر هنا.</p>') + (nxt ? '<div class="row"><p class="dim" style="margin:0">موعد القياس القادم: ' + esc(nxt) + '</p><button class="btn sm sec" data-act="mqEdit">تغيير</button></div>' : '') + (V.mqE ? '<div class="stack">' + mqEdit(V.mqE, 'mqSave') + '</div>' : '')
    + (bd.length ? '<h3>صور التقدم</h3><div class="row hpb">' + bd.map((b) => '<img alt="" src="' + b.th + '">').join('') + '</div>' : '') + '</section>';
}
function picFile(cb) { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none'; document.body.appendChild(inp); inp.onchange = () => { const f = inp.files && inp.files[0]; inp.remove(); if (f) cb(f); }; inp.click(); }
async function picPrep(file) { const [a, b, c, th] = await shrink(file, [[1280, 0.72], [1024, 0.62], [800, 0.55], [240, 0.6]]); return { img: [a, b, c].find((x) => x.length < 165000) || c, th }; }
const pid = () => 'p' + now().toString(36) + Math.random().toString(36).slice(2, 5);

// ---- 0.54: موعد المتابعة (الأسبوعي الثابت وغيره) مع تأكيد قبله بيوم، ووقت رد الأخصائي اليومي
function hm12(t) { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); if (!m) return t || ''; const h = +m[1]; return (h % 12 || 12) + ':' + m[2] + (h < 12 ? ' ص' : ' م'); }
function apNext() { const t = dkey(new Date()); return (S.appts || []).filter((a) => a.d >= t).sort((a, b) => (a.d + a.t).localeCompare(b.d + b.t))[0]; }
// 2.25 ردّ العميل على الموعد: «هحضر» أو «عايز أأجّل» (سبب + يوم/وقت مقترح اختياري) أو «مش هقدر أحضر» (اعتذار بسبب) — يصل الأخصائي فوراً
const AP_WHY = ['شغل / سفر', 'ظرف صحي', 'ظرف عائلي', 'الميعاد مش مناسب'];
function apResp(a, c) {
  const r = (S.apWhy || {})[a.id] || {}, why = [r.why, r.note].filter(Boolean).join(' — '), und = ' <button class="link" data-act="apUndo" data-v="' + esc(a.id) + '">غيّرت رأيي</button>';
  if (c === 'ok') return '<div class="banner ok apst">' + I('check') + '<span>بلّغت أخصائيك إنك هتحضر ✓' + und + '</span></div>';
  if (c === 'chg') return '<div class="banner warn apst">' + I('clock') + '<span>طلبت تأجيل الموعد' + (why ? ': ' + esc(why) : '') + (r.pd || r.pt ? ' • اقترحت ' + esc([r.pd ? new Date(r.pd + 'T12:00').toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' }) : '', r.pt ? hm12(r.pt) : ''].filter(Boolean).join(' ')) : '') + '؛ أخصائيك هيحدد معاك ميعاد جديد.' + und + '</span></div>';
  if (c === 'no') return '<div class="banner err apst">' + I('x') + '<span>اعتذرت عن الموعد' + (why ? ': ' + esc(why) : '') + '.' + und + '</span></div>';
  return '<div class="aprow"><button class="btn" data-act="apOk" data-v="' + esc(a.id) + '">' + I('check') + ' هحضر</button><button class="btn sec" data-act="apAsk" data-v="' + esc(a.id) + '" data-k="chg">⏳ عايز أأجّل</button><button class="btn sec" data-act="apAsk" data-v="' + esc(a.id) + '" data-k="no">✕ مش هقدر أحضر</button></div>';
}
function aprSheet() {
  const x = sheet, chips = AP_WHY.map((w) => '<button class="chip' + (x.why === w ? ' on' : '') + '" data-act="apWhy" data-v="' + esc(w) + '" aria-pressed="' + (x.why === w) + '">' + esc(w) + '</button>').join('');
  return '<div class="seg apseg" role="tablist"><button class="' + (x.k === 'chg' ? 'on' : '') + '" data-act="apK" data-v="chg" role="tab" aria-selected="' + (x.k === 'chg') + '">⏳ أأجّل لميعاد تاني</button><button class="' + (x.k === 'no' ? 'on' : '') + '" data-act="apK" data-v="no" role="tab" aria-selected="' + (x.k === 'no') + '">✕ أعتذر عن الموعد</button></div>'
    + '<span class="lbl">السبب</span><div class="chips apwhy">' + chips + '</div>'
    + '<label class="lbl" for="aprN">' + (x.why ? 'تفاصيل (اختياري)' : 'أو اكتب السبب') + '</label><textarea id="aprN" class="inp" rows="2" maxlength="200" placeholder="مثلاً: عندي امتحان الأسبوع ده">' + esc(x.note || '') + '</textarea>'
    + (x.k === 'chg' ? '<span class="lbl">ميعاد يناسبك (اختياري)</span><div class="row"><input id="aprD" class="inp" type="date" value="' + esc(x.pd || '') + '" min="' + dkey(new Date()) + '" aria-label="اليوم المقترح"><input id="aprT" class="inp tm" type="time" step="900" value="' + esc(x.pt || '') + '" aria-label="الوقت المقترح"></div>' : '')
    + '<button class="btn full" data-act="apSend">ابعت لأخصائيك</button><p class="dim">' + I('lock') + ' بيوصل لأخصائيك وحده، مشفّر.</p>';
}
function aprKeep() { if (!sheet || sheet.t !== 'apr') return; const g = (id) => { const e = document.getElementById(id); return e ? e.value : undefined; }; const n = g('aprN'), d = g('aprD'), t = g('aprT'); if (n !== undefined) sheet.note = n; if (d !== undefined) sheet.pd = d; if (t !== undefined) sheet.pt = t; }
['input', 'change'].forEach((ev) => document.addEventListener(ev, (e) => { const id = e.target && e.target.id; if (sheet && sheet.t === 'apr' && (id === 'aprN' || id === 'aprD' || id === 'aprT')) sheet[id === 'aprN' ? 'note' : id === 'aprD' ? 'pd' : 'pt'] = e.target.value; }, true));      // الحفظ أثناء الكتابة (إعادة الرسم لا تمسح ما كُتب)
// 2.79 حالة اشتراكي من أخصائيك: في «ملفي الصحي» دايماً، وفي الرئيسية لو قرب ينتهي أو انتهى أو متجمّد
function subSt() {
  const s = S.sub; if (!s) return null; const t = dkey(new Date()), d = Math.round((new Date(s.end + 'T12:00') - new Date(t + 'T12:00')) / 864e5), f = (x) => new Date(x + 'T12:00').toLocaleDateString('ar', { day: 'numeric', month: 'long' });
  if (s.st === 'stopped') return { k: 'stop', ic: '⛔', t: 'برنامجك متوقف حالياً' };
  if (s.st === 'paused') return { k: 'pause', ic: '⏸', t: 'اشتراكك موقوف مؤقتاً', x: 'متبقٍ لك ' + s.left + ' يوم تبدأ لما تستأنف مع أخصائيك' };
  if (s.frz && s.frz.from <= t && t <= s.frz.to) return { k: 'frz', ic: '🧊', t: 'اشتراكك مجمّد حتى ' + f(s.frz.to), x: 'أيام التجميد اتضافت، وينتهي اشتراكك ' + f(s.end) };
  if (d < 0) return { k: 'exp', ic: '💳', t: 'انتهى اشتراكك ' + f(s.end), x: 'راسل أخصائيك للتجديد' };
  if (d === 0) return { k: 'soon', ic: '💳', t: 'ينتهي اشتراكك اليوم', x: 'راسل أخصائيك للتجديد' };
  if (d <= 8) return { k: 'soon', ic: '💳', t: 'ينتهي اشتراكك بعد ' + d + (d === 1 ? ' يوم' : d === 2 ? ' يومين' : ' أيام'), x: 'في ' + f(s.end) + ' — راسل أخصائيك للتجديد' };
  return { k: 'ok', ic: '💳', t: 'اشتراكك ساري حتى ' + f(s.end), x: 'متبقٍ ' + d + ' يوم' };
}
function subCard(home) {
  const z = subSt(); if (!z || (home && !['soon', 'exp', 'frz'].includes(z.k))) return '';
  return '<section class="card stack subc subc-' + z.k + '"><div class="row"><span style="font-size:22px">' + z.ic + '</span><div style="flex:1"><h3>' + esc(z.t) + '</h3>' + (z.x ? '<p class="dim">' + esc(z.x) + '</p>' : '') + '</div>'
    + (z.k === 'soon' || z.k === 'exp' ? '<button class="btn sm sec" data-act="chat">راسل أخصائيك</button>' : '') + '</div></section>';
}
function apCard() {
  const a = apNext(); if (!a) return ''; const tmr = dkey(new Date(now() + 864e5)), tdy = dkey(new Date()), soon = a.d === tmr || a.d === tdy, c = (S.apConf || {})[a.id] || a.conf;
  const when = new Date(a.d + 'T12:00').toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' }) + ' • ' + hm12(a.t) + (a.mode ? ' • ' + a.mode : '');
  return '<section class="card stack apc' + (soon && !c ? ' soon' : '') + '"><div class="row"><span style="font-size:22px">📅</span><div style="flex:1"><h3>' + (a.d === tdy ? 'موعد متابعتك اليوم' : a.d === tmr ? 'غداً موعد متابعتك' : 'موعد متابعتك القادم') + '</h3><div class="dim">' + esc(a.type) + ' • ' + esc(when) + '</div></div></div>'
    + apResp(a, c) + (['ios', 'denied', 'off'].includes(pushState()) ? '<p class="dim apnot">🔔 عشان يوصلك تذكير الموعد حتى والتطبيق مقفول:</p>' + notifCard(false) : '') + '</section>';      // 2.26
}

// ---- 0.55: نقاطي ومكافآتي (يحددها أخصائيك)، وكود دعوتي
function ptsCard() {
  const P = S.pts; if (!P) return ''; const per = P.per === 'm' ? 'الشهر' : 'الأسبوع', rw = (P.rewards || []).filter((q) => +q.p > 0).sort((a, b) => a.p - b.p), nx = rw.find((q) => q.p > P.total), R = P.r || {};
  const how = [['day', 'كل يوم ترسل فيه «تسجيل اليوم»'], ['photo', 'صورة وجبة'], ['wk', 'قياس الأسبوع'], ['body', 'صورة التقدم'], ['att', 'حضور المتابعة']].filter((q) => +R[q[0]] > 0).map((q) => '<li>' + q[1] + ' <b>+' + (+R[q[0]]) + '</b></li>').join('');
  return (P.on ? '<section class="card stack pts"><div class="row" style="justify-content:space-between"><h3>🏅 نقاطي هذا ' + per + '</h3><b class="ptn">' + P.total + '</b></div>'
    + (nx ? '<div class="prog"><i style="width:' + Math.min(100, Math.round(P.total / nx.p * 100)) + '%"></i></div><p class="dim">باقي ' + (nx.p - P.total) + ' نقطة على «' + esc(nx.n) + '»</p>' : rw.length ? '<p class="dim">وصلت لكل مكافآت ' + per + ' 🎉</p>' : '')
    + (rw.length ? '<p class="mut">المكافآت: ' + rw.map((q) => q.p + ' ← ' + esc(q.n)).join(' • ') + '</p>' : '') + (how ? '<details><summary class="dim">كيف أجمع النقاط؟</summary><ul class="plist">' + how + '</ul><p class="dim">بحد أقصى ' + (P.cap || 0) + ' نقطة في اليوم.</p></details>' : '')
    + ((S.rwds || []).length ? '<p class="dim">حصلت على: ' + S.rwds.slice(-3).map((q) => esc(q.n)).join('، ') + '</p>' : '') + '</section>' : '')
    + (P.ref ? '<section class="card stack ref"><h3>🤝 كود دعوتي</h3><div class="row"><b class="refc" dir="ltr">' + esc(P.ref) + '</b><button class="btn sm sec" data-act="refShare">' + I('share') + ' شارك</button></div><p class="mut">من يشترك عند أخصائيك بهذا الكود خلال ' + P.refDays + ' يوماً يُحسب لك.' + (P.refTxt ? ' ' + esc(P.refTxt) : '') + '</p><p class="dim">اشترك من طرفك: ' + P.refs.length + (P.refs.length ? ' (' + P.refs.map(esc).join('، ') + ')' : '') + '</p></section>' : '');
}

// ---- 0.56: ما رشّحه الأخصائي من مكملات وأعشاب (مع الجرعة والتنبيه)
function suppCard() { const L = S.supps || []; return L.length ? '<section class="card stack"><h3>💊 مكملاتي من أخصائيك</h3>' + L.map((x) => '<div class="supi"><b>' + (x.k === 'h' ? '🌿 ' : '💊 ') + esc(x.n) + '</b>' + (x.dose ? '<div>' + esc(x.dose) + '</div>' : '') + (x.note ? '<div class="dim">' + esc(x.note) + '</div>' : '') + (x.warn ? '<div class="dim">⚠ ' + esc(x.warn) + '</div>' : '') + '</div>').join('') + '<p class="dim">لا تبدأ أو تغيّر جرعة دواء أو مكمل دون الرجوع لطبيبك وأخصائيك. يمكنك ضبط تذكير له من «التذكيرات».</p></section>' : ''; }

// ---- 0.57: أوقات الصلاة تُحسب على الجهاز بلا إنترنت (الهيئة المصرية لمدن مصر، وأم القرى لمدن السعودية)، والصلاة على النبي ﷺ، وخطواتي
const CITIES = [['القاهرة', 30.0444, 31.2357, 'eg'], ['الجيزة', 30.0131, 31.2089, 'eg'], ['الإسكندرية', 31.2001, 29.9187, 'eg'], ['المنصورة', 31.0409, 31.3785, 'eg'], ['طنطا', 30.7865, 31.0004, 'eg'], ['الزقازيق', 30.5877, 31.502, 'eg'], ['أسيوط', 27.1809, 31.1837, 'eg'], ['الأقصر', 25.6872, 32.6396, 'eg'], ['أسوان', 24.0889, 32.8998, 'eg'],
  ['الرياض', 24.7136, 46.6753, 'sa'], ['جدة', 21.4858, 39.1925, 'sa'], ['مكة المكرمة', 21.3891, 39.8579, 'sa'], ['المدينة المنورة', 24.5247, 39.5692, 'sa'], ['الدمام', 26.4207, 50.0888, 'sa'], ['الخبر', 26.2172, 50.1971, 'sa'], ['الطائف', 21.2854, 40.4183, 'sa'], ['أبها', 18.2164, 42.5053, 'sa'], ['تبوك', 28.3835, 36.5662, 'sa'], ['بريدة', 26.326, 43.975, 'sa'], ['الأحساء', 25.3648, 49.5878, 'sa'], ['القطيف', 26.5565, 50.0089, 'sa'], ['الظهران', 26.2361, 50.0393, 'sa'], ['الجبيل', 27.0046, 49.6225, 'sa'], ['حفر الباطن', 28.4328, 45.9708, 'sa'], ['حائل', 27.5114, 41.7208, 'sa'], ['عرعر', 30.9753, 41.0381, 'sa'], ['سكاكا', 29.9697, 40.2064, 'sa'], ['جازان', 16.8892, 42.5511, 'sa'], ['نجران', 17.4917, 44.1322, 'sa'], ['الباحة', 20.0129, 41.4677, 'sa'], ['ينبع', 24.0895, 38.0618, 'sa'], ['الخرج', 24.1554, 47.3346, 'sa'], ['عنيزة', 26.084, 43.994, 'sa'], ['الرس', 25.8695, 43.4973, 'sa'], ['خميس مشيط', 18.3093, 42.7292, 'sa'], ['بيشة', 19.9906, 42.6049, 'sa'], ['العلا', 26.6085, 37.9232, 'sa'], ['المجمعة', 25.9039, 45.3467, 'sa'], ['وادي الدواسر', 20.4731, 44.7894, 'sa'], ['القريات', 31.3318, 37.3428, 'sa'], ['طبرجل', 30.4999, 38.2161, 'sa'], ['دومة الجندل', 29.8113, 39.8669, 'sa'], ['طريف', 29.6233, 38.656, 'sa'], ['رفحاء', 29.6269, 43.4949, 'sa'], ['تيماء', 27.629, 38.546, 'sa'], ['ضباء', 27.35, 35.688, 'sa'], ['الوجه', 26.2333, 36.4667, 'sa'], ['أملج', 25.0386, 37.2681, 'sa'], ['حقل', 29.2885, 34.9366, 'sa'],
  ['بنها', 30.466, 31.1848, 'eg'], ['شبين الكوم', 30.5588, 31.0114, 'eg'], ['دمنهور', 31.0341, 30.4682, 'eg'], ['كفر الشيخ', 31.1107, 30.9388, 'eg'], ['دمياط', 31.4165, 31.8133, 'eg'], ['بورسعيد', 31.2653, 32.3019, 'eg'], ['الإسماعيلية', 30.5965, 32.2715, 'eg'], ['السويس', 29.9668, 32.5498, 'eg'], ['العريش', 31.1316, 33.7984, 'eg'], ['الطور', 28.241, 33.6222, 'eg'], ['شرم الشيخ', 27.9158, 34.33, 'eg'], ['الفيوم', 29.3084, 30.8428, 'eg'], ['بني سويف', 29.0661, 31.0994, 'eg'], ['المنيا', 28.1099, 30.7503, 'eg'], ['سوهاج', 26.5569, 31.6948, 'eg'], ['قنا', 26.1551, 32.716, 'eg'], ['الغردقة', 27.2579, 33.8116, 'eg'], ['الخارجة', 25.439, 30.5586, 'eg'], ['مرسى مطروح', 31.3543, 27.2373, 'eg'], ['6 أكتوبر', 29.9285, 30.9188, 'eg'], ['العاصمة الإدارية', 30.0197, 31.7453, 'eg']];
const PRN = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
function prayTimes(date, lat, lng, tz, method) {        // خوارزمية موقع الشمس القياسية (PrayTimes)؛ النتيجة بالدقائق من منتصف الليل بتوقيت tz
  const rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI, fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  const y = date.getFullYear(), mo = date.getMonth() + 1, dd = date.getDate(), Y = mo <= 2 ? y - 1 : y, M = mo <= 2 ? mo + 12 : mo, A = Math.floor(Y / 100), B = 2 - A + Math.floor(A / 4);
  const jd = Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + dd + B - 1524.5 - lng / 360, D = jd - 2451545;
  const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360), L = fix(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)), 360), e = 23.439 - 0.00000036 * D;
  const RA = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24), decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt = q / 15 - RA;
  const noon = 12 + tz - lng / 15 - (eqt > 12 ? eqt - 24 : eqt < -12 ? eqt + 24 : eqt);
  const T = (alt) => deg(Math.acos((Math.sin(rad(alt)) - Math.sin(rad(decl)) * Math.sin(rad(lat))) / (Math.cos(rad(decl)) * Math.cos(rad(lat))))) / 15;
  const asrAlt = deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - decl))))));
  const fa = method === 'sa' ? 18.5 : method === 'eg' ? 19.5 : 18, ia = method === 'eg' ? 17.5 : 17, mg = noon + T(-0.833);
  const m = (h) => Math.round(h * 60), mgm = m(mg) + 1;
  return { fajr: m(noon - T(-fa)), sunrise: m(noon - T(-0.833)), dhuhr: m(noon) + 1, asr: m(noon + T(asrAlt)), maghrib: mgm, isha: method === 'sa' ? mgm + 90 : m(noon + T(-ia)) };
}
const isMus = () => !(S && S.p && (S.p.rel === 'ك' || S.p.rel === 'ن'));                 // 0.61: المسلم (أو من لم يحدّد بعد من العملاء القدامى) فقط يرى الأذان والأذكار والقرآن والصلاة على النبي
function cityOpts(sel) {                                  // مدن مجمّعة بالبلد؛ السعودية أولاً
  const g = (k, t) => '<optgroup label="' + t + '">' + CITIES.filter((c) => c[3] === k).map((c) => '<option' + (sel === c[0] ? ' selected' : '') + '>' + c[0] + '</option>').join('') + '</optgroup>';
  return '<option value="">— اختر —</option>' + g('sa', 'المملكة العربية السعودية') + g('eg', 'مصر');
}
function prNow() { if (!isMus()) return null; const R = S.rem || {}, c = CITIES.find((x) => x[0] === R.prCity); if (!c) return null; const d = new Date(), tz = -d.getTimezoneOffset() / 60; return prayTimes(d, c[1], c[2], tz, c[3]); }
const m2hm = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function prCard() { const P = prNow(); if (!P) return ''; const n = new Date(), cm = n.getHours() * 60 + n.getMinutes(), nx = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].find((k) => P[k] > cm);
  return '<section class="card prc"><div class="row" style="justify-content:space-between"><h3>🕌 مواقيت الصلاة • ' + esc(S.rem.prCity) + '</h3>' + (nx ? '<span class="dim">التالية: ' + PRN[nx] + ' ' + hm12(m2hm(P[nx])) + '</span>' : '') + '</div><div class="prrow">' + ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map((k) => '<div class="' + (k === nx ? 'on' : '') + '"><small>' + PRN[k] + '</small><b>' + hm12(m2hm(P[k])) + '</b></div>').join('') + '</div></section>'; }
function stepsWeek() { let tot = 0, nd = 0; for (let i = 0; i < 7; i++) { const L = S.log[dkey(new Date(now() - i * 864e5))], v = L && L.h && +L.h.steps; if (v) { tot += v; nd++; } } return { tot, nd, avg: nd ? Math.round(tot / nd) : 0 }; }

/*KHAMS*/
/*QURANH*/

// ---------- مساعدات
function toast(m) { toastMsg = m; clearTimeout(toastT); toastT = setTimeout(() => { toastMsg = ''; render(); }, 3000); render(); }
function bmi() { const w = +S.p.weight, h = +S.p.height / 100; return w && h ? (w / (h * h)).toFixed(1) : '—'; }
function foodsOf(state) { return Object.keys(S.p.food).filter((k) => S.p.food[k] === state); }
function mealsBy(t) { const i = MEALS.findIndex((m) => m[0] === t); return DATA.bank.filter((b) => b[1][i]); }
const dayPlan = (dow) => { const d = S.plan[dow % S.plan.length], sig = JSON.stringify(S.mt || {}); if (d && d.__mt !== sig) { (d.slots || []).forEach((x) => { if (x.t0 === undefined) x.t0 = x.time; x.time = (S.mt && S.mt[x.name]) || x.t0; }); d.__mt = sig; } return d; };
// 0.97: مواعيد وجباتي: العميل يحدد وقت كل وجبة (بنظام 12 ساعة)، فتتبعه التذكيرات وماء ما قبل الوجبة. الوقت الأصلي من الأخصائي يبقى في t0
function mtNames() { const seen = {}, out = []; (S.plan || []).forEach((d) => (d.slots || []).forEach((x) => { if (!seen[x.name]) { seen[x.name] = 1; out.push([x.name, x.t0 !== undefined ? x.t0 : x.time]); } })); return out; }
function mtSheet() {
  const E = V.mtE || {}, rows = mtNames().map(([n, t0], i) => { const t = E[n] || (S.mt && S.mt[n]) || t0 || '08:00', m = /^(\d{1,2}):(\d{2})/.exec(t) || [0, 8, 0], h = +m[1], mi = Math.round(+m[2] / 15) * 15 % 60, h12 = h % 12 || 12, pm = h >= 12;
    const sel = (k, opts, v) => '<select class="inp mtsel" id="mt' + k + i + '" data-mt="' + i + '" data-mk="' + k + '" aria-label="' + esc(n) + '">' + opts.map((o) => '<option value="' + o[0] + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
    return '<div class="mtrow"><span class="mtn"><b>' + mealIc(n) + esc(n) + '</b><span class="dim">' + (S.mt && S.mt[n] ? 'من أخصائيك: ' + esc(hm12(t0)) : 'موعد أخصائيك') + '</span></span><span class="mtp" dir="ltr">' + sel('h', Array.from({ length: 12 }, (_, k) => [k + 1, k + 1]), h12) + '<b>:</b>' + sel('m', [[0, '00'], [15, '15'], [30, '30'], [45, '45']], mi) + sel('a', [[0, 'ص'], [1, 'م']], pm ? 1 : 0) + '</span></div>'; }).join('');
  return '<p class="mut">اختر الوقت الذي تأكل فيه كل وجبة عادةً. يصلك تذكير الوجبة في موعدها، وتذكير كوبَي الماء قبلها بربع ساعة.</p><div class="mtlist">' + rows + '</div>'
    + '<button class="btn full" data-act="mtSave">' + I('check') + ' احفظ مواعيدي</button>' + (S.mt && Object.keys(S.mt).length ? '<button class="btn sec full" data-act="mtReset">ارجع لمواعيد أخصائيي</button>' : '');
}
function mtRead() { const out = {}; mtNames().forEach(([n], i) => { const g = (k) => +(($('#mt' + k + i) || {}).value || 0), h = g('h') % 12 + (g('a') ? 12 : 0); out[n] = String(h).padStart(2, '0') + ':' + String(g('m')).padStart(2, '0'); }); return out; }
// 1.15 م0 (قرار المالك): سجل اليوم يبقى مع الصنف نفسه عند وصول خطة محدّثة، ويُحذف إن أُزيل الصنف. المفاتيح تبقى بصيغتها (وجبة_سطر) فيقرؤها «زنها Pro» كما هي
function remapLogs(oldP, newP, LOG) {
  LOG = LOG || (S && S.log) || {};
  const nm = (l) => String((l && (l[1] || l[2])) || '');
  Object.keys(LOG).forEach((k) => {
    if (k < dkey(new Date(now() - 14 * 864e5))) return; const L = LOG[k], dow = new Date(k + 'T12:00:00').getDay(), od = oldP[dow % oldP.length], nd = newP[dow % newP.length]; if (!L || !od || !nd) return;
    const find = (si, name, used) => { const tryS = (j) => { const s2 = nd.slots[j]; if (!s2) return -1; for (let q = 0; q < s2.lines.length; q++) if (!used[j + '_' + q] && nm(s2.lines[q]) === name) return q; return -1; };
      let q = tryS(si); if (q >= 0) return si + '_' + q; const sn = od.slots[si] && od.slots[si].name; for (let j = 0; j < nd.slots.length; j++) if (j !== si && nd.slots[j].name === sn) { q = tryS(j); if (q >= 0) return j + '_' + q; } return null; };
    ['ck', 'sw'].forEach((f) => { const src = L[f] || {}, out = {}, used = {}; Object.keys(src).forEach((key) => { const [si, li] = key.split('_').map(Number), ol = od.slots[si] && od.slots[si].lines[li]; if (!ol) return; const nk = find(si, nm(ol), used); if (nk) { used[nk] = 1; out[nk] = src[key]; } }); L[f] = out; });
  });
}
const dl = (dow) => { const k = dateFor(dow); return (S.log[k] = S.log[k] || { ck: {}, sw: {}, note: {}, skip: {}, water: 0 }); };
const lineT = (l) => l[2];
function itemsOfDay(d) { let n = 0, done = 0; const L = S.log[dateFor(d)] || { ck: {} }; dayPlan(d).slots.forEach((s, si) => s.lines.forEach((l, li) => { n++; if (L.ck[si + '_' + li]) done++; })); return [done, n]; }
function adhBack(back) { const dt = new Date(now() - back * 86400000), L = S.log[dkey(dt)]; if (!L || !S.plan) return null; let n = 0, done = 0; dayPlan(dt.getDay()).slots.forEach((s, si) => s.lines.forEach((l, li) => { n++; if (L.ck[si + '_' + li]) done++; })); return n ? done / n : null; }
// 2.35 ملف الأخصائي كما يصل من «زنها Pro»: نص منقّى، وروابط https لمواقع التواصل الأربعة فقط، والجوال بصيغة دولية
const PF_SO = { ig: ['Instagram', /^(www\.)?instagram\.com$/], fb: ['Facebook', /^(www\.|m\.)?(facebook|fb)\.com$/], tt: ['TikTok', /^(www\.)?tiktok\.com$/], yt: ['YouTube', /^(www\.|m\.)?(youtube\.com|youtu\.be)$/] };
const pfT = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const okPf = (o) => {
  if (!o || typeof o !== 'object') return null; const so = {};
  Object.keys(PF_SO).forEach((k) => { try { const u = new URL(String((o.so || {})[k] || '')); if (u.protocol === 'https:' && PF_SO[k][1].test(u.hostname.toLowerCase()) && !u.username) so[k] = u.href.slice(0, 160); } catch (e) { } });
  const wa = /^\+[1-9]\d{7,14}$/.test(String(o.wa || '')) ? String(o.wa) : '';
  return { tt: pfT(o.tt, 20), sp: pfT(o.sp, 80), md: ['on', 'cl', 'mx'].indexOf(o.md) >= 0 ? o.md : '', gov: pfT(o.gov, 40), cln: pfT(o.cln, 60), bio: pfT(o.bio, 300), so, wa };
};
const drCard = () => {
  const p = S.dpf || {}, md = { on: 'متابعة أونلاين', cl: 'متابعة في العيادة', mx: 'أونلاين + عيادة' }[p.md] || '';
  return '<div class="drp"><div class="av"' + (S.dph ? ' style="padding:0;overflow:hidden"' : '') + '>' + drAv() + '</div><div><b>' + esc(S.dname) + '</b>' + (p.sp ? '<div class="drsp">' + esc(p.sp) + '</div>' : '') + '</div></div>'
    + '<div class="drtg">' + (p.gov ? '<span>📍 ' + esc(p.gov) + (p.cln ? ' — ' + esc(p.cln) : '') + '</span>' : '') + (md ? '<span>💻 ' + md + '</span>' : '') + '</div>'
    + (p.bio ? '<p class="drbio">' + esc(p.bio) + '</p>' : '')
    + (Object.keys(p.so || {}).length ? '<div class="drso">' + Object.keys(p.so).map((k) => '<a href="' + esc(p.so[k]) + '" target="_blank" rel="noopener noreferrer">' + PF_SO[k][0] + '</a>').join('') + '</div>' : '')
    + (p.wa ? '<a class="btn ghost drwa" href="https://wa.me/' + p.wa.slice(1) + '" target="_blank" rel="noopener noreferrer">📞 واتساب <bdi dir="ltr">' + esc(p.wa) + '</bdi></a>' : '')
    + '<button class="btn" data-act="chat">' + I('msg') + ' راسل أخصائيك هنا</button>';
};
const okPh = (v) => typeof v === 'string' && v.length < 60000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '';
const drAv = () => S.dph ? '<img src="' + S.dph + '" alt="' + esc(S.dname || 'الأخصائي') + '" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block">' : esc(drInit());
const drInit = () => { let n = String(S.dname || 'أ'); const t = S.dpf && S.dpf.tt; if (t && n.indexOf(t + ' ') === 0) n = n.slice(t.length + 1); return n.replace(/^(د\.?|دكتور[ة]?|أ\.|كابتن)\s*/, '').trim().charAt(0) || 'أ'; };      // 2.35: يتشال اللقب المكتوب يدوي

// ---------- الشاشات قبل الحساب
// ---------- 1.35 واجهة الدخول الجديدة (تصميم المالك): بداية كحلية بالنجوم وزيزو على الكثبان، ترحيب «غيّر أسلوب حياتك»، دخول على ورقة بيضاء، ورمز الدخول بنفس الهوية
const ZS_SKY = '<svg class="zs-sky" viewBox="0 0 390 300" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="#8fe3bd"><path d="M70 60 l4 11 l11 4 l-11 4 l-4 11 l-4 -11 l-11 -4 l11 -4 Z"/><path d="M330 150 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 Z"/><path d="M40 190 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 Z"/></g><g fill="#fff"><path d="M300 40 l2.5 7 l7 2.5 l-7 2.5 l-2.5 7 l-2.5 -7 l-7 -2.5 l7 -2.5 Z"/><path d="M200 22 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z"/><path d="M360 230 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z"/><circle cx="130" cy="110" r="2"/><circle cx="250" cy="90" r="1.6"/><circle cx="20" cy="120" r="1.6"/></g><g fill="#d9f6e9"><ellipse cx="150" cy="70" rx="38" ry="12"/><ellipse cx="170" cy="60" rx="24" ry="14"/><ellipse cx="300" cy="105" rx="44" ry="13"/><ellipse cx="322" cy="94" rx="26" ry="15"/><ellipse cx="40" cy="250" rx="36" ry="11"/><ellipse cx="58" cy="241" rx="20" ry="12"/></g></svg>';
const ZS_LEAVES = '<svg class="zs-leaves" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#3fae6a" opacity=".9"><path d="M40 60 q22 -18 40 0 q-22 18 -40 0 Z" transform="rotate(-30 60 60)"/><path d="M320 40 q18 -14 34 0 q-18 14 -34 0 Z" transform="rotate(25 337 40)"/><path d="M300 200 q20 -16 38 0 q-20 16 -38 0 Z" transform="rotate(-15 319 200)"/><path d="M60 220 q16 -12 30 0 q-16 12 -30 0 Z" transform="rotate(35 75 220)"/></g><g fill="#2c7f52"><path d="M20 290 q30 -70 60 0 Z"/><path d="M50 300 q20 -50 40 0 Z"/><path d="M320 300 q25 -60 50 0 Z"/><path d="M290 300 q18 -40 36 0 Z"/></g></svg>';
const zsZz = (o) => window.Zizo ? Zizo.svg(o) : '';
function scrBoot() { return '<div class="scr"><div class="boot"><div><div class="logo">' + LOGO + '</div><div class="spin"></div><p>جارٍ فتح دعوتك…</p></div></div></div>'; }
function scrBad() {
  const has = !!localStorage.getItem(KEY);
  return '<div class="scr"><div class="boot"><div class="stack" style="max-width:320px"><div class="logo">' + LOGO + '</div><div class="empty"><div class="ei" style="color:var(--coral)">' + I('alert') + '</div><p class="err">' + esc(V.err) + '</p></div>'
    + (V.retry ? '<button class="btn full" data-act="retry">إعادة المحاولة</button>' : '') + (has ? '<button class="btn sec full" data-act="toLock">لدي حساب على هذا الجوال</button>' : '') + '</div></div></div>';
}
// ---------- شاشات المستخدم الجديد (0.39): بداية حيّة ← 3 قصص تفاعلية ← اختيار الشكل ← (التسجيل) ← أول إنجاز. تظهر مرة واحدة على الجهاز ولها تخطٍّ دائماً.
const ONB_KEY = 'hissati_onb', ONB_IMG = window.HX_ONB || [], RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const onbSeen = () => { if (DEMO) return false; try { return localStorage.getItem(ONB_KEY) === '1'; } catch (e) { return true; } };
function onbDone() { try { localStorage.setItem(ONB_KEY, '1'); } catch (e) { } if (S) S.fw = S.fw || 'pending'; V.onb = null; V.screen = ''; render(); }
const onbPhoto = (i) => ONB_IMG[i] ? '<i class="onb-photo" style="background-image:url(' + ONB_IMG[i] + ')"></i>' : '';
const ONB_PLATE = '<svg viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="82" rx="86" ry="46" fill="rgba(255,255,255,.1)" stroke="currentColor" stroke-opacity=".5" stroke-width="2"/><ellipse cx="100" cy="82" rx="62" ry="32" fill="none" stroke="currentColor" stroke-opacity=".25"/><circle cx="78" cy="76" r="17" fill="#ffe9a8"/><circle cx="78" cy="76" r="8" fill="#ffb931"/><circle cx="116" cy="70" r="15" fill="#ffe9a8"/><circle cx="116" cy="70" r="7" fill="#ffb931"/><path d="M62 98c14 8 44 10 76 0" fill="none" stroke="#6fe3a9" stroke-width="7" stroke-linecap="round"/><circle cx="140" cy="94" r="10" fill="#e85d75"/><path d="M140 84c2-6 6-8 9-8" stroke="#6fe3a9" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M58 52c8-14 22-18 30-10" stroke="currentColor" stroke-opacity=".5" fill="none" stroke-width="3" stroke-linecap="round"><animate attributeName="d" dur="3s" repeatCount="indefinite" values="M58 52c8-14 22-18 30-10;M58 50c8-16 24-14 30-12;M58 52c8-14 22-18 30-10"/></path></svg>';
const ONB_ALT = ['½ كوب جبن قريش', '30 جم جبنة بيضاء', '3 بيضات مسلوقة'], ONB_ALT2 = ['1 كوب حليب قليل الدسم', '170 جم زبادي سادة', '⅔ كوب لبن رائب'];
function onbBars(i) { return '<div class="onb-bars" aria-hidden="true">' + [1, 2, 3].map((n) => '<i class="' + (n < i ? 'done' : n === i ? 'cur' : '') + '"><b' + (n === i && !RM ? ' class="fill"' : '') + '></b></i>').join('') + '</div>'; }
// ---- 0.99: المقدمة القصصية قبل التعريف: يختار العميل دولته فنخاطبه بلهجته، ثم أربع شاشات تُكتب سطورها حرفاً حرفاً مع اهتزاز خفيف لكل حرف
// (الاهتزاز لأندرويد؛ آيفون لا يدعمه في المتصفح). نصوص اللهجات مسودة بانتظار مراجعة المالك
const INTRO_KEY = 'hissati_intro', INTRO_CC = 'hissati_cc';
const INTRO_C = [['eg', '🇪🇬', 'مصر', 'eg'], ['sa', '🇸🇦', 'السعودية', 'sa'], ['ae', '🇦🇪', 'الإمارات', 'gulf'], ['kw', '🇰🇼', 'الكويت', 'gulf'], ['qa', '🇶🇦', 'قطر', 'gulf'], ['bh', '🇧🇭', 'البحرين', 'gulf'], ['om', '🇴🇲', 'عُمان', 'gulf'], ['jo', '🇯🇴', 'الأردن', 'lev'], ['ps', '🇵🇸', 'فلسطين', 'lev'], ['sy', '🇸🇾', 'سوريا', 'lev'], ['lb', '🇱🇧', 'لبنان', 'lev'], ['iq', '🇮🇶', 'العراق', 'fus'], ['ye', '🇾🇪', 'اليمن', 'fus'], ['sd', '🇸🇩', 'السودان', 'fus'], ['ly', '🇱🇾', 'ليبيا', 'fus'], ['tn', '🇹🇳', 'تونس', 'fus'], ['dz', '🇩🇿', 'الجزائر', 'fus'], ['ma', '🇲🇦', 'المغرب', 'fus'], ['xx', '🌍', 'دولة أخرى', 'fus']];
const INTRO_T = {
  eg: [['من السبت', 'بنقولها كل أسبوع', ['هبدأ الدايت من السبت', 'بعد العزومة دي بس', 'الأسبوع الجاي إن شاء الله'], '', 'أيوه، ده أنا!'], ['والسبت بييجي…', '', ['نبدأ بحماس', 'نجوع يومين', 'ونرجع زي ما كنا'], 'عشان الدايت كان عقاب، مش خطة على مقاسنا', 'كمّل'], ['زِنها مختلفة', 'مش دايت وخلاص', ['خطة من أخصائيك، بأكل بتحبه', 'طبقك بيتملي وأنت بتعلّم وجباتك', 'كوبايتين مية قبل كل وجبة، وتذكير في ميعادك'], '', 'كمّل'], ['خطوة واحدة النهارده', '', ['مش هنغيّر حياتك في يوم. هنمشي معاك خطوة بخطوة.'], '', 'يلا نبدأ']],
  sa: [['من الأحد', 'نقولها كل أسبوع', ['ببدأ الدايت من الأحد', 'بس بعد هالعزيمة', 'الأسبوع الجاي إن شاء الله'], '', 'إيه، هذا أنا!'], ['ويجي الأحد…', '', ['نبدأ متحمسين', 'نجوع يومين', 'ونرجع مثل ما كنا'], 'لأن الدايت كان عقاب، مو خطة على مقاسنا', 'كمّل'], ['زِنها غير', 'مو دايت وبس', ['خطة من أخصائيك، بأكل تحبه', 'صحنك يمتلي وأنت تعلّم وجباتك', 'كوبين موية قبل كل وجبة، وتذكير بوقتك'], '', 'كمّل'], ['خطوة وحدة اليوم', '', ['ما راح نغيّر حياتك بيوم. نمشي معك خطوة خطوة.'], '', 'يلا نبدأ']],
  gulf: [['من الأحد', 'نقولها كل أسبوع', ['ببدأ الدايت من الأحد', 'بس بعد هالعزيمة', 'الأسبوع الياي إن شاء الله'], '', 'إي، هذا أنا!'], ['وييي الأحد…', '', ['نبدأ متحمسين', 'نجوع يومين', 'ونرجع مثل ما كنا'], 'لأن الدايت كان عقاب، مو خطة على مقاسنا', 'كمّل'], ['زِنها غير', 'مو دايت وبس', ['خطة من أخصائيك، بأكل تحبه', 'صحنك يمتلي وأنت تعلّم وجباتك', 'كوبين ماي قبل كل وجبة، وتذكير بوقتك'], '', 'كمّل'], ['خطوة وحدة اليوم', '', ['ما راح نغيّر حياتك بيوم. نمشي وياك خطوة خطوة.'], '', 'يلا نبدأ']],
  lev: [['من الاثنين', 'منقولها كل أسبوع', ['رح بلّش الدايت من الاثنين', 'بس بعد هالعزيمة', 'الأسبوع الجاي إن شاء الله'], '', 'إي، هاد أنا!'], ['وبيجي الاثنين…', '', ['منبلّش بحماس', 'منجوع يومين', 'ومنرجع متل ما كنّا'], 'لأنو الدايت كان عقاب، مش خطة على قياسنا', 'كمّل'], ['زِنها غير', 'مش دايت وبس', ['خطة من أخصائيك، بأكل بتحبّه', 'صحنك بيتعبّى وأنت عم تعلّم وجباتك', 'كاستين مي قبل كل وجبة، وتذكير بوقتك'], '', 'كمّل'], ['خطوة وحدة اليوم', '', ['ما رح نغيّر حياتك بيوم. منمشي معك خطوة خطوة.'], '', 'يلا نبلّش']],
  fus: [['غداً', 'نقولها دائماً', ['سأبدأ الحمية غداً', 'بعد هذه المناسبة فقط', 'الأسبوع المقبل إن شاء الله'], '', 'نعم، هذا أنا!'], ['ويأتي الغد…', '', ['نبدأ بحماس', 'نجوع يومين', 'ثم نعود كما كنّا'], 'لأن الحمية كانت عقاباً، لا خطة تناسبنا', 'متابعة'], ['زِنها مختلفة', 'ليست حمية عابرة', ['خطة من أخصائيك، بطعام تحبه', 'طبقك يمتلئ وأنت تعلّم وجباتك', 'كوبان من الماء قبل كل وجبة، وتذكير في موعدك'], '', 'متابعة'], ['خطوة واحدة اليوم', '', ['لن نغيّر حياتك في يوم. سنمشي معك خطوة بخطوة.'], '', 'هيا نبدأ']]
};
const INTRO_ART = [
  // 1) تقويم «السبت» محاط بدائرة، وبجانبه دونات
  '<svg viewBox="0 0 280 190" aria-hidden="true"><ellipse cx="140" cy="172" rx="112" ry="10" fill="#eef1fb"/><g class="ia-bob"><rect x="38" y="34" width="118" height="124" rx="16" fill="#fff" stroke="#dfe4f5" stroke-width="2"/><path d="M38 50a16 16 0 0 1 16-16h86a16 16 0 0 1 16 16v20H38z" fill="#ff7a59"/><rect x="62" y="22" width="9" height="24" rx="4.5" fill="#24306b"/><rect x="123" y="22" width="9" height="24" rx="4.5" fill="#24306b"/><g fill="#e3e8f6"><rect x="52" y="84" width="18" height="14" rx="4"/><rect x="78" y="84" width="18" height="14" rx="4"/><rect x="104" y="84" width="18" height="14" rx="4"/><rect x="130" y="84" width="18" height="14" rx="4"/><rect x="52" y="108" width="18" height="14" rx="4"/><rect x="78" y="108" width="18" height="14" rx="4"/><rect x="104" y="108" width="18" height="14" rx="4"/><rect x="52" y="132" width="18" height="14" rx="4"/><rect x="78" y="132" width="18" height="14" rx="4"/></g><rect x="130" y="108" width="18" height="14" rx="4" fill="#ffd27a"/><circle class="ia-ring" cx="139" cy="115" r="17" fill="none" stroke="#ff7a1a" stroke-width="3.5" stroke-dasharray="5 6" stroke-linecap="round"/></g><g class="ia-bob b2"><circle cx="212" cy="118" r="38" fill="#f4c98a"/><path d="M176 112c2-22 20-34 38-33s34 14 34 34c-6 8-12 2-18 8s-12 10-20 6-10-12-18-8-14 2-16-7z" fill="#ff8fb1"/><circle cx="212" cy="118" r="12" fill="#fff"/><g stroke-width="4" stroke-linecap="round"><path d="M192 98l5 3" stroke="#6ad3b0"/><path d="M214 90l1 6" stroke="#ffd27a"/><path d="M234 102l-5 3" stroke="#7fb0ff"/><path d="M230 122l-5-2" stroke="#fff"/><path d="M190 120l4 4" stroke="#fff"/></g></g><path d="M176 52l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#ffd27a"/><circle cx="24" cy="96" r="5" fill="#c9b6ff"/><circle cx="258" cy="60" r="6" fill="#8fe3c0"/></svg>',
  // 2) ميزان مؤشره يتأرجح، وأوراق التقويم تطير
  '<svg viewBox="0 0 280 190" aria-hidden="true"><ellipse cx="140" cy="172" rx="112" ry="10" fill="#eef1fb"/><rect x="34" y="62" width="132" height="104" rx="24" fill="#7fe0b8"/><rect x="34" y="62" width="132" height="104" rx="24" fill="none" stroke="#3fbf93" stroke-width="2"/><path d="M62 118a38 38 0 0 1 76 0z" fill="#fff"/><g stroke="#24306b" stroke-width="3" stroke-linecap="round"><path d="M72 106l4 4M100 88v6M128 106l-4 4"/></g><path class="ia-needle" d="M100 118V92" stroke="#ff5a3c" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="118" r="6" fill="#24306b"/><rect x="64" y="134" width="72" height="12" rx="6" fill="#56c79e"/><g class="ia-pg p1"><rect x="186" y="96" width="46" height="54" rx="8" fill="#fff" stroke="#dfe4f5" stroke-width="2"/><rect x="186" y="96" width="46" height="16" rx="8" fill="#ff7a59"/><rect x="196" y="122" width="26" height="5" rx="2.5" fill="#e3e8f6"/><rect x="196" y="133" width="18" height="5" rx="2.5" fill="#e3e8f6"/></g><g class="ia-pg p2"><rect x="204" y="48" width="38" height="44" rx="7" fill="#fff" stroke="#dfe4f5" stroke-width="2"/><rect x="204" y="48" width="38" height="13" rx="7" fill="#c9b6ff"/></g><g class="ia-pg p3"><rect x="236" y="20" width="30" height="34" rx="6" fill="#fff" stroke="#dfe4f5" stroke-width="2"/><rect x="236" y="20" width="30" height="10" rx="6" fill="#7fb0ff"/></g><circle cx="22" cy="56" r="6" fill="#ffd27a"/><path d="M186 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ff8fb1"/></svg>',
  '',
  // 4) شخصية تمشي في طريق بين التلال نحو العلم
  '<svg viewBox="0 0 300 220" aria-hidden="true"><ellipse cx="150" cy="128" rx="140" ry="84" fill="#fff3e0"/><circle cx="272" cy="38" r="15" fill="#ffc94d"/><g fill="#e6efff"><ellipse cx="66" cy="50" rx="24" ry="10"/><ellipse cx="84" cy="43" rx="15" ry="9"/><ellipse cx="184" cy="34" rx="18" ry="7"/></g><defs><clipPath id="iacl"><ellipse cx="150" cy="128" rx="140" ry="84"/></clipPath></defs><g clip-path="url(#iacl)"><path d="M18 170c30-46 76-58 116-40 34-36 92-46 150 22v28H18z" fill="#bfe8c9"/><path d="M10 196c40-36 96-44 140-24 40-26 96-22 142 14v24H10z" fill="#8fd6a4"/><path d="M40 208c44-6 62-30 100-38s56-34 82-78" fill="none" stroke="#fbe6c2" stroke-width="20" stroke-linecap="round"/><path class="ia-path" d="M40 208c44-6 62-30 100-38s56-34 82-78" fill="none" stroke="#f1c98a" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 10"/></g><path d="M226 92V46" stroke="#24306b" stroke-width="4" stroke-linecap="round"/><path d="M228 48l30 10-30 12z" fill="#ff7a1a"/><g fill="#4fae77"><circle cx="250" cy="168" r="14"/><circle cx="266" cy="176" r="10"/><circle cx="42" cy="170" r="11"/></g><g fill="#fff"><circle cx="196" cy="150" r="3"/><circle cx="92" cy="196" r="3"/><circle cx="252" cy="150" r="2.5"/></g><g class="ia-walk"><rect x="92" y="118" width="16" height="24" rx="7" fill="#ffb347"/><path d="M110 150l-8 26M118 150l10 24" stroke="#24306b" stroke-width="8" stroke-linecap="round"/><path d="M98 178h10M124 176h11" stroke="#ff5a3c" stroke-width="6" stroke-linecap="round"/><rect x="100" y="112" width="26" height="42" rx="12" fill="#2bb39a"/><path d="M120 126l24-14" stroke="#f3c39a" stroke-width="7" stroke-linecap="round"/><circle cx="114" cy="98" r="14" fill="#f3c39a"/><path d="M100 98a14 14 0 0 1 28-3c-8 1-14-2-18-7-2 5-6 8-10 10z" fill="#3a2a1f"/><circle cx="119" cy="100" r="1.8" fill="#24306b"/><path d="M116 106q4 3 8 0" fill="none" stroke="#24306b" stroke-width="1.8" stroke-linecap="round"/></g></svg>'];
const introSeen = () => { if (DEMO) return true; try { return localStorage.getItem(INTRO_KEY) === '1'; } catch (e) { return true; } };
const introOn = () => V.screen === 'onb' && V.onb && V.onb.in !== -1 && !introSeen();
function introDia(o) { const c = INTRO_C.find((x) => x[0] === o.cc); return INTRO_T[c ? c[3] : 'fus']; }
function scrIntro(o) {
  const st = o.in || 0, skip = '<button class="onb-skip" data-act="introSkip">تخطّي</button>';
  if (!st) return '<div class="scr onb intro in-cc"><div class="onb-mesh"><i></i><i></i><i></i></div>' + skip + '<div class="in-top"><div class="in-logo" role="img" aria-label="زنها">' + LOGO + '</div><h1>أهلاً بك في زِنها</h1><p>من أي بلد أنت؟ لنكلّمك بلهجتك.</p></div><div class="in-ccs" role="list">' + INTRO_C.map((c) => '<button class="in-c" role="listitem" data-act="introCC" data-v="' + c[0] + '"><span aria-hidden="true">' + c[1] + '</span>' + c[2] + '</button>').join('') + '</div></div>';
  const T = introDia(o)[st - 1], ty = o.ty || (o.ty = { l: 0, c: 0, done: RM || st === 3 }), cards = st === 3;
  const lines = T[2].map((t, i) => cards ? '<li class="in-card k' + i + '" style="animation-delay:' + (.25 + i * .55) + 's"><b class="in-ic">' + I(['book', 'utensils', 'glass'][i]) + '</b><span>' + esc(t) + '</span></li>' : '<li class="in-l' + (st === 4 ? ' p' : '') + '" id="inl' + i + '">' + esc(ty.done || i < ty.l ? t : i === ty.l ? t.slice(0, ty.c) : '') + (!ty.done && i === ty.l ? '<i class="in-caret"></i>' : '') + '</li>').join('');
  return '<div class="scr onb intro in-s' + st + (ty.done ? ' fin' : '') + '" data-act="introTap"><div class="onb-mesh"><i></i><i></i><i></i></div>' + skip + '<div class="in-dots" aria-hidden="true">' + [1, 2, 3, 4].map((n) => '<i class="' + (n === st ? 'on' : n < st ? 'was' : '') + '"></i>').join('') + '</div>'
    + '<div class="in-body"><h1>' + esc(T[0]) + '</h1>' + (T[1] ? '<p class="in-sub">' + esc(T[1]) + '</p>' : '') + '<ul class="in-ls' + (cards ? ' cards' : '') + '" aria-live="polite">' + lines + '</ul>' + (T[3] ? '<p class="in-punch">' + esc(T[3]) + '</p>' : '') + (INTRO_ART[st - 1] ? '<div class="in-art">' + INTRO_ART[st - 1] + '</div>' : '') + '</div>'
    + '<div class="onb-foot in-foot"><button class="btn full" data-act="introNext">' + esc(T[4]) + '</button></div></div>';
}
let introT = 0;
function introRun() {                                 // يكتب السطر الحالي حرفاً حرفاً في العنصر مباشرة (بلا إعادة رسم)، ويهتز الجوال اهتزازاً خفيفاً مع كل حرف
  clearTimeout(introT); introT = 0; if (!introOn()) return; const o = V.onb, st = o.in || 0, ty = o.ty; if (!st || !ty || ty.done) return;
  const L = introDia(o)[st - 1][2], step = () => {
    if (!introOn() || V.onb !== o || (o.in || 0) !== st || ty.done) return; const t = L[ty.l], el = document.getElementById('inl' + ty.l);
    if (ty.c < t.length) { ty.c++; if (el) el.innerHTML = esc(t.slice(0, ty.c)) + '<i class="in-caret"></i>'; if (t[ty.c - 1] !== ' ' && navigator.vibrate) try { navigator.vibrate(7); } catch (e) { } introT = setTimeout(step, t[ty.c - 1] === ' ' ? 95 : 58); return; }
    if (el) el.textContent = t; if (ty.l < L.length - 1) { ty.l++; ty.c = 0; const nx = document.getElementById('inl' + ty.l); if (nx) nx.innerHTML = '<i class="in-caret"></i>'; introT = setTimeout(step, 420); return; }
    ty.done = true; render();
  };
  introT = setTimeout(step, ty.l || ty.c ? 60 : 520);
}
function introEnd(all) { clearTimeout(introT); try { localStorage.setItem(INTRO_KEY, '1'); } catch (e) { } if (V.onb) { V.onb.in = -1; V.onb.i = 1; } if (all) onbDone(); else render(); }
function scrOnb() {
  const o = V.onb || (V.onb = { i: 0 }), i = o.i;
  if (introOn()) return scrIntro(o);
  if (i === 0) return '<div class="scr onb onb-splash zs-splash" data-act="onbNext" role="button" aria-label="متابعة">' + ZS_SKY + '<div class="onb-logo" role="img" aria-label="زنها">' + LOGO + '</div><div class="zs-zz">' + zsZz({ wave: 1, mouth: 'laugh', eyes: 'open', anim: 'jump' }) + '</div><div class="zs-dune"></div><div class="zs-name"><h1>زِنها <span>Zenha</span></h1><p class="onb-tag">صحتك، رشاقتك، وأسلوب حياتك</p></div><button class="onb-skip" data-act="onbSkip">تخطّي</button></div>';
  if (i <= 3) {
    const T = [['خطتك من أخصائيك', 'وجباتك بكمياتها، بدّل ما لا يناسبك بلمسة، وتبقى خطتك متوازنة.'], ['يومك بلمسة', 'الماء والعادات والأذكار… المس وشاهد تقدّمك يمتلئ أمامك.'], ['لست وحدك', 'أخصائيك يتابعك ويراسلك، وتحديات أسبوعية وشهادات تقدير تشجّعك.']][i - 1];
    let art = '';
    if (i === 1) art = '<div class="onb-demo plate" data-onb="plate" role="button" tabindex="0" aria-label="المس الصورة لترى الأصناف">' + ONB_PLATE + '<div class="onb-meal"><b>الإفطار</b><span>2 شريحة توست</span><span class="swp">' + ONB_ALT[0] + '</span><span>' + ONB_ALT2[0] + '</span><button class="btn sm sec" data-onb="swap" aria-label="بدّل الصنف">' + I('swap') + ' بدّل</button></div><em class="onb-hint">المس الصحن</em></div>';
    else if (i === 2) art = '<div class="onb-demo cups"><div class="onb-cup" data-onb="cup" role="button" tabindex="0" aria-label="المس لتملأ الكوب"><svg viewBox="0 0 80 110" aria-hidden="true"><defs><clipPath id="ocp"><path d="M12 8h56l-6 90a8 8 0 0 1-8 7H26a8 8 0 0 1-8-7z"/></clipPath></defs><g clip-path="url(#ocp)"><rect class="ow" x="0" y="100" width="80" height="110" fill="#6aa0ff"/></g><path d="M12 8h56l-6 90a8 8 0 0 1-8 7H26a8 8 0 0 1-8-7z" fill="none" stroke="currentColor" stroke-width="3"/></svg><b class="oc">0 / 4</b></div><div class="onb-heart" data-onb="heart" role="button" tabindex="0" aria-label="المس ليمتلئ القلب">' + heartSvg(0, 1) + '<b class="oh">0%</b></div><em class="onb-hint">المس الكوب والقلب</em></div>';
    else art = '<div class="onb-demo chat"><div class="cb a">أهلاً سارة! أرسلت لك خطة هذا الأسبوع 👋</div><div class="cb typing" aria-hidden="true"><i></i><i></i><i></i></div><div class="cb b">شكراً دكتور! بدأت اليوم 💪</div><div class="cch"><span>تحدي الأسبوع: الماء 8 أكواب</span><div class="bar"><i></i></div></div><div class="cert">🏅<b>شهادة تقدير</b><span>باسمك</span></div></div>';
    return '<div class="scr onb onb-story s' + i + '" data-i="' + i + '"><div class="onb-mesh"><i></i><i></i><i></i></div>' + onbPhoto(i) + onbBars(i) + '<button class="onb-skip" data-act="onbSkip">تخطّي</button><button class="onb-edge l" data-act="onbNext" aria-label="التالي"></button><button class="onb-edge r" data-act="onbPrev" aria-label="السابق"></button>'
      + '<div class="onb-art">' + art + '</div><div class="onb-txt"><h1>' + T[0] + '</h1><p>' + T[1] + '</p>' + (i === 3 ? '<p class="onb-lock">' + I('lock') + ' بياناتك مشفّرة: لا يقرؤها إلا أخصائيك</p>' : '') + '</div><div class="onb-foot"><button class="btn full" data-act="onbNext">' + (i === 3 ? 'لنبدأ' : 'التالي') + '</button><span class="dim" aria-live="polite">الشاشة ' + i + ' من 3</span></div></div>';
  }
  const cur = window.HxTheme ? HxTheme.get() : 'classic', T = [['classic', 'الحالي'], ['sun', 'إشراق'], ['rose', 'وردة'], ['pulse', 'نبض'], ['sadu', 'سدو']];
  return '<div class="scr onb onb-theme"><div class="onb-mesh"><i></i><i></i><i></i></div><button class="onb-skip" data-act="onbFinish">تخطّي</button><div class="onb-txt" style="margin-top:56px"><h1>اختر الشكل الذي يريحك</h1><p>تقدر تغيّره لاحقاً من «الإعدادات». خطتك وبياناتك لا تتغير.</p></div><div class="hx-themes" role="radiogroup" aria-label="مظهر التطبيق">'
    + T.map((t) => '<button class="hx-th" role="radio" aria-checked="' + (cur === t[0]) + '" data-act="theme" data-v="' + t[0] + '"><span class="hx-pv" data-theme="' + t[0] + '" aria-hidden="true"><i class="h"></i><i class="k"><b></b></i><i class="k s"></i><i class="c"></i></span><span class="hx-tl">' + t[1] + (cur === t[0] ? ' ✓' : '') + '</span></button>').join('') + '</div><div class="onb-foot"><button class="btn full" data-act="onbFinish">ابدأ</button></div></div>';
}
function onbNextStage(d) { const o = V.onb || (V.onb = { i: 0 }); o.i = Math.max(1, Math.min(4, o.i + d)); render(); }
// أحداث العروض التفاعلية (تعدّل العناصر مباشرة بلا إعادة رسم فلا تتوقف حركتها)
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-onb]'); if (!el) return; const k = el.dataset.onb, root = el.closest('.onb-demo') || el;
  if (k === 'plate') { if (e.target.closest('[data-onb="swap"]')) return; root.classList.toggle('open'); }
  else if (k === 'swap') { const a = root.querySelector('.swp'), b = a.nextElementSibling, n = ((+root.dataset.n || 0) + 1) % 3; root.dataset.n = n; a.textContent = ONB_ALT[n]; b.textContent = ONB_ALT2[n]; a.classList.remove('flash'); void a.offsetWidth; a.classList.add('flash'); }
  else if (k === 'cup') { const n = Math.min(4, (+el.dataset.n || 0) + 1); el.dataset.n = n; el.querySelector('.ow').setAttribute('y', String(100 - 88 * n / 4)); el.querySelector('.oc').textContent = n + ' / 4'; el.classList.toggle('full', n >= 4); if (n >= 4 && navigator.vibrate) try { navigator.vibrate([12, 40, 18]); } catch (x) { } }
  else if (k === 'heart') { const p = Math.min(1, (+el.dataset.p || 0) + 0.25); el.dataset.p = p; el.querySelector('.heart').outerHTML = heartSvg(p, 1); el.querySelector('.oh').textContent = Math.round(p * 100) + '%'; el.classList.toggle('full', p >= 1); }
});
// القصص: تقدّم تلقائي بانتهاء حركة الشريط، إيقاف بالضغط المطوّل، سحب أفقي للتنقل
document.addEventListener('animationend', (e) => { if (e.target.matches && e.target.matches('.onb-bars .fill') && V.screen === 'onb') onbNextStage(1); });
let onbP = null;
document.addEventListener('pointerdown', (e) => { const st = e.target.closest && e.target.closest('.onb-story'); if (!st || e.target.closest('button,[data-onb]')) return; onbP = { x: e.clientX, t: setTimeout(() => { st.classList.add('hold'); onbP && (onbP.held = 1); }, 220) }; }, { passive: true });
const onbUp = (e) => { if (!onbP) return; clearTimeout(onbP.t); const st = document.querySelector('.onb-story'); if (st) st.classList.remove('hold'); const dx = e.clientX - onbP.x; onbP = null; if (Math.abs(dx) > 48 && V.screen === 'onb') onbNextStage(dx > 0 ? 1 : -1); };
document.addEventListener('pointerup', onbUp, { passive: true }); document.addEventListener('pointercancel', () => { if (onbP) { clearTimeout(onbP.t); onbP = null; const st = document.querySelector('.onb-story'); if (st) st.classList.remove('hold'); } }, { passive: true });
let onbT = 0; function onbSplashTimer() { if (V.screen === 'onb' && V.onb && V.onb.i === 0 && !introOn()) { if (!onbT) onbT = setTimeout(() => { onbT = 0; if (V.screen === 'onb' && V.onb && V.onb.i === 0) onbNextStage(1); }, RM ? 1400 : 2600); } else { clearTimeout(onbT); onbT = 0; } }
// أول إنجاز بعد التسجيل: كوب ماء واحد ← احتفال وسلسلة اليوم الأول ← بعدها فقط يُعرض التثبيت والإشعارات
function firstWinCard() {
  return '<section class="card firstwin"><div class="fw-cup" aria-hidden="true">' + I('glass') + '</div><div><h2>ابدأ يومك: اشرب أول كوب ماء</h2><p class="dim">خطوة صغيرة تبدأ بها سلسلتك. المس الزر بعد أن تشرب.</p></div><button class="btn full" data-act="firstWin">' + I('drop') + ' شربت أول كوب</button></section>';
}
function scrStart() {                               // بلا حساب ولا رابط (مثل فتح التطبيق المثبّت أول مرة): الترحيب ثم الدخول برمز الدعوة أو اسم المستخدم أو رمز النقل
  return '<div class="scr zstart"><div class="scroll">'
    + '<section class="zs-hero">' + ZS_LEAVES + '<div class="zs-walk">' + zsZz({ prop: ['apple', 'water'], mouth: 'smile', anim: 'walk' }) + '</div></section>'
    + '<section class="zs-sheet"><h1>غيّر أسلوب حياتك</h1><p>تابع تغذيتك ونشاطك وصحتك اليومية بسهولة ومرح مع زِنها.</p><button class="btn full zs-go" data-act="zsGo">ابدأ الآن</button></section>'
    + '<section class="zs-login" id="zsLogin"><div class="zs-brand" role="img" aria-label="زنها">' + LOGO + '</div><h2>تسجيل الدخول</h2><p class="zs-sub">' + I('lock') + ' بياناتك مشفّرة، لا يقرؤها إلا أخصائيك</p>'
    + '<label class="zs-l" for="invIn">رابط الدعوة أو رمزها</label><input class="inp zs-in" id="invIn" dir="ltr" autocomplete="off" placeholder="ألصق الرابط كما وصلك"><button class="btn full" data-act="useInv">متابعة</button><p class="zs-hint">أرسله لك أخصائيك على واتساب</p>'
    + '<div class="zs-or"><span>أو</span></div>'
    + '<div class="zs-alt"><b>' + I('user') + ' اسم المستخدم وكلمة السر</b><input class="inp zs-in" id="crU" dir="ltr" value="' + esc(V.inst && V.inst.u || '') + '" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="اسم المستخدم"><input class="inp zs-in" id="crP" dir="ltr" type="password" autocomplete="current-password" placeholder="كلمة السر"><button class="btn sec full" data-act="useCred"' + (V.busy ? ' disabled' : '') + '>دخول</button></div>'
    + '<div class="zs-alt"><b>' + I('phone') + ' لديّ حساب على جوال آخر</b><span class="dim">من التطبيق القديم: «أنا» ← «نقل حسابي» ← انسخ الرمز وألصقه هنا.</span><input class="inp zs-in" id="xferIn" dir="ltr" autocomplete="off" placeholder="HX1-…"><button class="btn sec full" data-act="useXfer"' + (V.busy ? ' disabled' : '') + '>نقل حسابي</button></div>'
    + '<div class="zs-alt"><b>🌙 تحدي الخمس، بلا اشتراك</b><span class="dim">30 يوماً: الصلاة في وقتها، ختمة بالآيات، الماء، الأذكار، و30 دقيقة حركة يومياً.</span><button class="btn sec full" data-act="khgStartG">تعرّف على التحدي</button></div>'
    + (V.err ? '<p class="err">' + esc(V.err) + '</p>' : '') + '</section></div></div>';
}
function scrMoved() { return '<div class="scr"><div class="boot"><div class="stack" style="max-width:320px"><div class="empty"><div class="ei" style="background:rgba(111,227,169,.15);color:var(--mint)">' + I('check') + '</div><h1>انتقل حسابك ✓</h1><p class="mut">صار «زنها» يعمل من التطبيق المثبّت أو الجوال الجديد، ومُسح من هنا. افتح «زنها» من أيقونته.</p></div></div></div></div>'; }
// ---- 0.61: أول تسجيل: الديانة ثم التذكيرات التي يريدها العميل (لئلا يبحث عنها في الإعدادات)
function scrSetup() {
  const U = V.setup = V.setup || { rel: '', city: '', mq: { d: 5, t: '08:00' }, on: { water: 1, meals: 1, wh: 1, pray: 1, adhAm: 1, adhPm: 1, sal: 1, med: 0 } }, mus = U.rel === 'م';
  const row = (k, t, d) => '<label class="remrow"><span><b>' + t + '</b><span class="dim">' + d + '</span></span><input type="checkbox" class="sw" data-act="setupTog" data-v="' + k + '"' + (U.on[k] ? ' checked' : '') + '></label>';
  const rel = (v, t) => '<button class="chip' + (U.rel === v ? ' on' : '') + '" data-act="setupRel" data-v="' + v + '">' + t + '</button>';
  return '<div class="scr setup"><div class="scroll"><div class="stack"><div style="padding-top:18px"><h1>نجهّز تطبيقك</h1><p class="mut">اختر ما يناسبك فتصلك التذكيرات التي تريدها دون أن تبحث عنها. تغيّر كل شيء لاحقاً من «الإعدادات».</p></div>'
    + '<section class="card stack"><h3>' + I('user') + ' ديانتك</h3><div class="chips">' + rel('م', 'مسلم') + rel('ك', 'مسيحي') + rel('ن', 'أفضّل عدم التحديد') + '</div>'
    + (mus ? '<div class="banner info">' + I('check') + '<span>سنفعّل لك تلقائياً: مواقيت الصلاة وتذكيرها، وأذكار الصباح والمساء، ورسائل القرآن.</span></div>' : U.rel ? '<p class="dim">لن تظهر لك مواقيت الصلاة ولا الأذكار ولا القرآن.</p>' : '') + '</section>'
    + (mus ? '<section class="card stack"><h3>🕌 مدينتك للأذان</h3><select class="inp" id="setupCity" aria-label="مدينتك">' + cityOpts(U.city) + '</select><p class="dim">المواقيت تُحسب على جوالك بلا إنترنت (أم القرى للسعودية، والهيئة المصرية لمصر).</p></section>' : '')
    + '<section class="card stack"><h3>' + I('bell') + ' التذكيرات</h3>' + row('water', 'شرب الماء', 'كل ساعتين نهاراً') + row('meals', 'مواعيد الوجبات', 'في أوقات وجبات خطتك') + row('wh', '🎡 عجلة رسالة اليوم', 'تذكير الساعة 9:00 صباحاً') + row('med', 'موعد الدواء', 'تضيف أوقات أدويتك لاحقاً من «الإعدادات»')
    + (mus ? row('pray', '🕌 مواقيت الصلاة', U.city ? 'تذكير عند كل صلاة في ' + esc(U.city) : 'اختر مدينتك أولاً') + row('adhAm', 'أذكار الصباح', 'كل يوم 6:00 صباحاً') + row('adhPm', 'أذكار المساء', 'كل يوم 5:30 مساءً') + row('sal', 'ﷺ الصلاة على النبي', 'مساءً، والجمعة ثلاث مرات') : '') + '<p class="dim">تحتاج تفعيل الإشعارات ليصلك التذكير والتطبيق مغلق؛ نطلب الإذن عند التشغيل.</p></section>'
    + '<section class="card stack"><h3>' + I('trend') + ' موعد قياسك الأسبوعي</h3><p class="dim">نذكّرك على الشاشة كل أسبوع بقياس الوزن (والخصر إن أحببت) في هذا الموعد، وبصورة التقدم مرة كل شهر. تغيّره لاحقاً من «صفحتي الصحية».</p>' + mqEdit(U.mq || { d: 5, t: '08:00' }) + '</section>'
    + '<button class="btn full" data-act="setupGo"' + (U.rel ? '' : ' disabled') + '>متابعة</button><button class="btn ghost full" data-act="setupSkip">تخطّي</button></div></div></div>';
}
function setupApply(skip) {
  const U = V.setup || {}; if (!skip && U.rel) {
    const mus = U.rel === 'م'; S.p.rel = U.rel; S.rem = Object.assign({ water: false, meals: false }, S.rem, { water: !!U.on.water, meals: !!U.on.meals, wh: !!U.on.wh, med: !!U.on.med });
    Object.assign(S.rem, mus ? { prCity: U.city || '', pray: !!U.on.pray && !!U.city, adhAm: !!U.on.adhAm, adhPm: !!U.on.adhPm, sal: !!U.on.sal } : { pray: false, adhAm: false, adhPm: false, sal: false });
    if (U.mq && U.mq.d >= 0) { S.mq = { d: U.mq.d, t: U.mq.t || '08:00' }; S.rem.mq = true; }
    if (mus && U.city) { const c = CITIES.find((x) => x[0] === U.city); if (c && S.rem.prCity === U.city) S.rem.prCity = U.city; }
  }
  S.screen = 'wizard'; S.step = 1; V.setup = null; save(); remSync(true);
}
function scrInvite() {
  const c = S.cat || {};
  return '<div class="scr"><div class="scroll"><div class="invite">'
    + '<div class="logo">' + LOGO + '</div>'
    + '<div class="card dr"><div class="av"' + (S.dph ? ' style="padding:0;overflow:hidden"' : '') + '>' + drAv() + '</div><div><b>' + esc(S.dname) + '</b>' + (c.clinic ? '<div class="dim">' + esc(c.clinic) + '</div>' : '') + '<div class="mut" style="font-size:14px;margin-top:4px">يدعوك لبدء خطتك الغذائية على «زنها»</div></div></div>' + (['ios', 'inapp'].indexOf(installState()) >= 0 ? installCard('invite') : '')
    + '<div class="feats">'
    + feat('user', 'سجّل بياناتك مرة واحدة', 'خمس خطوات قصيرة، ويُحفظ ما تكتبه تلقائياً.')
    + feat('heart', 'اختر ما تحب وما لا تحب', 'ما لا تحبه لا يظهر في خطتك.')
    + feat('cal', 'خطتك في جوالك', 'يرسلها أخصائيك هنا يوماً بيوم.')
    + feat('check', 'تابع يومك بلمسة', 'علّم ما أكلته، وبدّل بما يناسبك من نفس المجموعة.')
    + feat('lock', 'بياناتك مشفّرة', 'لا يقرؤها إلا أخصائيك، وتُقفل على جوالك برمز دخول.')
    + '</div></div></div>'
    + '<div class="foot"><button class="btn full" data-act="go" data-v="pin">' + (installState() === 'ios' ? 'التسجيل هنا في Safari' : 'ابدأ التسجيل') + '</button></div></div>';
}
function feat(i, t, d) { return '<div class="feat"><span class="fi">' + I(i) + '</span><div><b>' + t + '</b><div class="dim">' + d + '</div></div></div>'; }
function pad(cur) {
  const dots = [0, 1, 2, 3].map((i) => '<span class="' + (cur.length > i ? 'f' : '') + '">' + (cur.length > i ? '•' : '') + '</span>').join('');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k) => k ? '<button data-act="pin" data-v="' + k + '" aria-label="' + (k === '⌫' ? 'حذف' : k) + '"' + (V.busy ? ' disabled' : '') + '>' + k + '</button>' : '<span></span>').join('');
  return '<div class="pin" aria-label="الرمز">' + dots + '</div><div class="pad">' + keys + '</div>';
}
function scrPin() {
  const conf = !!V.pin1;
  return '<div class="scr zpin"><div class="zp-top">' + ZS_SKY + '<button class="back zp-back" data-act="pinBack" data-v="" aria-label="رجوع">' + I('back') + '</button><div class="zp-zz">' + zsZz({ prop: 'lock', mouth: conf ? 'smile' : 'calm', eyes: 'open' }) + '</div></div>'
    + '<div class="zp-sheet"><h2>' + (conf ? 'أعد كتابة الرمز' : V.xfer ? 'رمز الدخول لهذا الجهاز' : 'أنشئ رمز الدخول') + '</h2>'
    + '<p class="mut">' + (conf ? 'للتأكيد، اكتب الرمز نفسه مرة ثانية.' : 'رمز من 4 أرقام تفتح به «زنها» على هذا الجوال. بلا بريد ولا كلمة سر طويلة.') + '</p>'
    + pad(V.pin) + (V.err ? '<p class="err">' + esc(V.err) + '</p>' : '') + (V.busy ? '<div class="spin"></div><p class="dim">جارٍ إنشاء حسابك المشفّر…</p>' : '<p class="dim">' + (V.guest || (S && S.guest) ? 'الرمز يحمي تقدّمك في التحدي على هذا الجوال. احفظه، فلا يمكن استرجاعه.' : 'إن غيّرت جوالك يرسل لك أخصائيك رابطاً جديداً.') + '</p>') + '</div></div>';
}
function scrLock() {
  const r = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })(), wait = V.until > now() ? Math.ceil((V.until - now()) / 1000) : 0;
  return '<div class="scr zpin zlock"><div class="zp-top">' + ZS_SKY + '<div class="zp-zz">' + zsZz({ wave: 1, mouth: V.err ? 'calm' : 'smile' }) + '</div></div>'
    + '<div class="zp-sheet"><h2>أهلاً من جديد 👋</h2><p class="mut">اكتب رمز الدخول' + (r.dn ? ': خطتك مع ' + esc(r.dn) : '') + '</p>' + pad(V.pin)
    + (wait ? '<p class="err">محاولات كثيرة. انتظر ' + wait + ' ثانية.</p>' : V.err ? '<p class="err">' + esc(V.err) + '</p>' : '') + (V.busy ? '<div class="spin"></div>' : '')
    + '<button class="link" data-act="forgot">نسيت الرمز؟</button></div></div>';
}
function head(t, act, v, sub) { return '<div class="hd"><button class="back" data-act="' + act + '" data-v="' + v + '" aria-label="رجوع">' + I('back') + '</button><div class="t">' + (sub ? '<div class="stepk">' + sub + '</div>' : '') + '<h2>' + t + '</h2></div></div>'; }
// ---------- الاستبيان: يُعرض كما أعدّه الأخصائي (يصل مع الدعوة؛ HForms يكمّل ما ينقصه). نظامان: الحصص (ex) والجرامات (g)
let FS = [], SYS = 'ex', FF = null;      // 2.04 FF: الاستبيان كاملاً (بأقسامه المخفية) لشرط الظهور ودمج «أكمل ملفك»
function mkForm() { const f0 = S.cat && S.cat.form, sy = f0 && f0.sys || (S.cat && S.cat.sys); const f = HForms.normalize(sy !== 'g' ? Object.assign({}, f0 || {}, { tailor: 1 }) : f0, sy); SYS = f.sys; FF = f; FS = HForms.visibleSteps(f); }   // 1.05: الاستبيان الموحّد دائماً لنظام الحصص (حتى الدعوات القديمة)
const shOk = (q) => { if (!q.sh) return true; const c = FF && [].concat(...FF.steps.filter((s) => !s.hide).map((s) => s.q)).find((x) => x.id === q.sh[0]); if (!c || c.hide) return true; return [].concat((S.p.cq || {})[q.sh[0]] || []).includes(q.sh[1]); };   // 2.04 سؤال يظهر حسب إجابة سؤال آخر (إن أُخفي السؤال المتحكم يظهر دائماً)
const vq = (st) => st.q.filter((q) => !q.hide && !(q.fem && S.p.sex !== 'أنثى') && shOk(q));   // 1.69 أسئلة النساء لا تظهر لغيرهن
const lab = (q, forId) => (forId ? '<label for="' + forId + '">' : '<span class="lbl">') + esc(q.label) + (q.req ? ' <span class="req">*</span>' : '') + (forId ? '</label>' : '</span>') + (q.help ? '<div class="dim">' + esc(q.help) + '</div>' : '');
function inp(k, label, type, extra) { const nm = type === 'number', ph = type === 'tel'; return '<div class="field"><label for="f_' + k + '">' + label + '</label><input class="inp" id="f_' + k + '" data-bind="' + k + '" type="' + (nm ? 'text' : type || 'text') + '"' + (nm ? ' data-numf="1" autocomplete="off"' : ph ? ' data-tel="1"' : '') + ' value="' + esc(S.p[k]) + '" ' + (extra || '') + '></div>'; }
const oL = (q, v, d) => HForms.optLabel ? HForms.optLabel(q, v, d) : d, oOn = (q, v) => !HForms.optOn || HForms.optOn(q, v);   // 1.45 خيارات الأسئلة الأساسية كما عدّلها الأخصائي (القيمة لا تتغير)
function toggles(key, list, sel, q) { sel = sel || S.p[key]; return '<div class="chips">' + list.filter((x) => !q || oOn(q, x) || sel.includes(x)).map((x) => '<button class="chip' + (sel.includes(x) ? ' on' : '') + '" data-act="tog" data-k="' + key + '" data-v="' + esc(x) + '">' + (sel.includes(x) ? I('check') : '') + esc(q ? oL(q, x, x) : x) + '</button>').join('') + '</div>'; }
const seg = (k, vals, cur, labels) => '<div class="segc">' + vals.map((x, i) => '<button class="' + (String(cur) === String(x) ? 'on' : '') + '" data-act="set" data-k="' + k + '" data-v="' + esc(x) + '">' + esc(labels ? labels[i] : x) + '</button>').join('') + '</div>';
const dayTypes = () => (S.cat && S.cat.dayTypes) || ['راحة', 'تدريب خفيف', 'تدريب متوسط', 'تدريب ثقيل'];
function sched() { if (!Array.isArray(S.p.sched) || S.p.sched.length !== 7) S.p.sched = Array.from({ length: 7 }, () => ({ type: dayTypes()[0], min: 0, time: '' })); return S.p.sched; }
// ---------- 1.02 مسار التفصيل: أسئلة النموذج التفاعلي داخل «زنها» (الأخصائي يولّد الخطة بالمحرك الجديد عند الاعتماد)
const TL_ROLES = [['pro', 'البروتين', ['meat', 'fish', 'egg', 'cheese', 'proc', 'tofu', 'leg']], ['carb', 'النشويات', ['bread', 'grain', 'cereal', 'tuber', 'snk']], ['dairy', 'الألبان', ['dairy']], ['veg', 'الخضار', ['veg']], ['fruit', 'الفاكهة', ['fruit']], ['fat', 'الدهون والمكسرات', ['oil', 'nuts', 'olive', 'tahini', 'avo', 'spread', 'nutb']]];
const TL_MIN = { B: { pro: 2, carb: 1, dairy: 1, fruit: 1 }, L: { pro: 3, carb: 2, veg: 2 }, D: { pro: 2, carb: 1, veg: 1 }, S: { fruit: 2, fat: 1 } };
function tlP() { const p = S.p; if (!p.mfood) p.mfood = { B: {}, L: {}, D: {}, S: {} }; if (!p.freq) p.freq = { poultry: 3, red: 2, fish: 2 }; if (!p.week) p.week = 'mix'; if (!p.cook) p.cook = 'me'; if (!p.out) p.out = 'rare'; if (!p.fast) p.fast = 'no'; if (!p.scale) p.scale = 'mix'; if (p.target == null) p.target = ''; return p; }
function tlCC() { let cc = ''; try { cc = localStorage.getItem(INTRO_CC) || ''; } catch (e) { } return cc === 'eg' ? 'eg' : ['sa', 'ae', 'kw', 'qa', 'bh', 'om'].includes(cc) ? 'sa' : ''; }
function tlMeals() { return (+S.p.nmeals || 5) >= 4 ? ['B', 'L', 'D', 'S'] : ['B', 'L', 'D']; }
function tlFoods(t, role) { const ti = MEALS.findIndex((m) => m[0] === t), cz = tlCC(), R = TL_ROLES.find((r) => r[0] === role)[2], hf = fHid(); return DATA.foods.filter((f) => !hf.has(f[0]) && f[2] && f[2][ti] === '1' && R.includes(f[3]) && !f[5] && (f[4] === 'both' || f[4] === 'intl' || !cz || f[4] === cz)).sort((a, b) => (b[4] === cz) - (a[4] === cz)); }
const tlName = (f) => f[6] || f[0];
function tlCount(t, role, st) { const m = tlP().mfood[t] || {}; return tlFoods(t, role).filter((f) => m[f[0]] === (st || 'love')).length; }
function tlMealOk(t) { const mn = TL_MIN[t] || {}; return Object.keys(mn).every((r) => tlCount(t, r) >= Math.min(mn[r], tlFoods(t, r).length)); }
// 1.05 اختيار الأكلات كما في النموذج: مقدمة الفطور بالطبق ← شاشة لكل قسم في الفطور ← شاشة لكل وجبة بعده؛ الطبق يمتلئ مع الاختيار
const TL_SEC = { B: ['pro', 'carb', 'dairy', 'fruit', 'veg', 'fat'], L: ['pro', 'carb', 'veg', 'fat'], D: ['pro', 'carb', 'veg', 'fat'], S: ['fruit', 'dairy', 'fat', 'carb'] };
const TL_C = { pro: '#ff7a59', carb: '#ffc94d', dairy: '#7fb0ff', fruit: '#ff8fb1', veg: '#3fbf93', fat: '#c9a0ff' };
const TL_TIP = { pro: 'البروتين يطيل الشبع، فنحرص على وجوده في كل وجبة.', carb: 'لا نلغي النشويات، بل نختار كميتها لتناسب هدفك.', dairy: 'الألبان تضيف الكالسيوم والبروتين.', fruit: 'الفواكه تضيف الألياف وطعماً حلواً صحياً.', vegfat: 'الخضار تملأ الطبق بسعرات قليلة، والدهون الصحية بكمية صغيرة تكفي.' };
const TL_EMO = [['بيض', '🥚'], ['جبن', '🧀'], ['لبنة', '🥣'], ['زبادي', '🥣'], ['حليب', '🥛'], ['لبن', '🥛'], ['خبز', '🍞'], ['توست', '🍞'], ['عيش', '🫓'], ['فينو', '🥖'], ['شوفان', '🥣'], ['أرز', '🍚'], ['مكرونة', '🍝'], ['معكرونة', '🍝'], ['بطاطس', '🥔'], ['بطاطا', '🍠'], ['ذرة', '🌽'], ['فشار', '🍿'], ['عدس', '🫘'], ['فول سوداني', '🥜'], ['فول', '🫘'], ['حمص', '🫘'], ['لوبيا', '🫘'], ['فاصوليا', '🫘'], ['بازلاء', '🫛'], ['دجاج', '🍗'], ['ديك رومي', '🦃'], ['كبدة', '🥩'], ['لحم', '🥩'], ['بقر', '🥩'], ['ضأن', '🥩'], ['كفتة', '🍖'], ['سمك', '🐟'], ['بلطي', '🐟'], ['تونة', '🐟'], ['سلمون', '🐟'], ['سردين', '🐟'], ['جمبري', '🦐'], ['روبيان', '🦐'], ['زيتون', '🫒'], ['زيت', '🫒'], ['طحينة', '🥜'], ['سمسم', '🥜'], ['لوز', '🌰'], ['جوز', '🌰'], ['بندق', '🌰'], ['كاجو', '🌰'], ['فستق', '🌰'], ['مكسرات', '🌰'], ['أفوكادو', '🥑'], ['زبدة', '🧈'], ['سمن', '🧈'], ['تفاح', '🍎'], ['موز', '🍌'], ['برتقال', '🍊'], ['يوسفي', '🍊'], ['عنب', '🍇'], ['فراولة', '🍓'], ['مانجو', '🥭'], ['بطيخ', '🍉'], ['شمام', '🍈'], ['خوخ', '🍑'], ['دراق', '🍑'], ['كمثرى', '🍐'], ['تمر', '🌴'], ['تين', '🍈'], ['رمان', '🍎'], ['أناناس', '🍍'], ['كيوي', '🥝'], ['طماطم', '🍅'], ['خيار', '🥒'], ['جزر', '🥕'], ['فلفل', '🫑'], ['خس', '🥬'], ['جرجير', '🥬'], ['سبانخ', '🥬'], ['ملوخية', '🥬'], ['سلطة', '🥗'], ['بروكلي', '🥦'], ['قرنبيط', '🥦'], ['باذنجان', '🍆'], ['كوسة', '🥒'], ['كوسا', '🥒'], ['طعمية', '🧆'], ['فلافل', '🧆'], ['فريك', '🌾'], ['بليلة', '🌾'], ['برغل', '🌾'], ['كشري', '🍲'], ['قلقاس', '🥔'], ['بامية', '🫛'], ['جوافة', '🍐'], ['بصل', '🧅'], ['فجل', '🥬'], ['شوربة', '🍲'], ['آيس', '🍨'], ['بوظة', '🍨'], ['شوكولاتة', '🍫'], ['عسل', '🍯'], ['مربى', '🍯']];
const TL_GEMO = { pro: '🍳', carb: '🌾', dairy: '🥛', fruit: '🍎', veg: '🥬', fat: '🫒' };
const tlEmo = (n, r) => { const e = TL_EMO.filter((x) => n.includes(x[0])).sort((a, b) => b[0].length - a[0].length || n.indexOf(a[0]) - n.indexOf(b[0]))[0]; return e ? e[1] : TL_GEMO[r] || '🍽'; };   // الأطول أولاً: «فاصوليا بيضاء» لا تأخذ رمز البيض؛ وعند التساوي الأسبق في الاسم: «أرز أبيض» أرز لا بيض (2.70)
const tlRN = (r) => TL_ROLES.find((x) => x[0] === r)[1], tlMN = (t) => MEALS.find((m) => m[0] === t)[1];
const tlNeed = (t, r) => Math.min((TL_MIN[t] || {})[r] || 0, tlFoods(t, r).length);
const tlSecs = (t) => TL_SEC[t].filter((r) => tlFoods(t, r).length);
function tlSeq() { return ['all']; }   // 2.70 «ذوقك في الأكل»: شاشة واحدة بدل 9 شاشات فرعية
function tlSeqOld() { const q = ['in']; ['pro', 'carb', 'dairy', 'fruit', 'vegfat'].forEach((g) => { if (tlGs('B:' + g).length) q.push('B:' + g); }); tlMeals().slice(1).forEach((t) => { if (tlSecs(t).length) q.push(t); }); return q; }
function tlGs(id) { if (id === 'in') return []; const [t, g] = id.split(':'); return g ? (g === 'vegfat' ? ['veg', 'fat'] : [g]).filter((r) => tlFoods(t, r).length) : tlSecs(t); }
const tlSubOk = (id) => { const t = id.split(':')[0]; return tlGs(id).every((r) => tlCount(t, r) >= tlNeed(t, r)); };
function tlPlate(t, size, anim) {
  const ws = tlSecs(t).map((r) => { const n = tlNeed(t, r), c = tlCount(t, r); return { c: TL_C[r], f: anim ? 0 : n ? Math.min(1, c / n) : c ? 1 : 0 }; }), N = ws.length || 1, R = 50, gap = N > 1 ? 2.4 : 0;
  const pt = (a) => { const r = (a - 90) * Math.PI / 180; return (60 + R * Math.cos(r)).toFixed(2) + ' ' + (60 + R * Math.sin(r)).toFixed(2); };
  const wd = (i) => { if (N === 1) return 'M60 10a50 50 0 1 0 .01 0Z'; const a = i * 360 / N + gap, b = (i + 1) * 360 / N - gap; return 'M60 60L' + pt(a) + 'A' + R + ' ' + R + ' 0 ' + (b - a > 180 ? 1 : 0) + ' 1 ' + pt(b) + 'Z'; };
  return '<div class="tlpb"><svg class="tlplate' + (anim ? ' anim' : '') + '" viewBox="0 0 120 120" width="' + size + '" height="' + size + '" role="img" aria-label="طبق ' + tlMN(t) + '"><circle class="rim" cx="60" cy="60" r="57"/><circle class="well" cx="60" cy="60" r="52.5"/>'
    + ws.map((w, i) => '<path class="wb" d="' + wd(i) + '"/><path class="wf" d="' + wd(i) + '" style="fill:' + w.c + ';--s:' + Math.sqrt(w.f).toFixed(3) + (anim ? ';animation-delay:' + (.2 + i * .28) + 's' : '') + '"/>').join('') + '<circle class="hub" cx="60" cy="60" r="5"/></svg></div>';
}
function tlSecHtml(t, r) {
  const m = tlP().mfood[t] || (S.p.mfood[t] = {}), list = tlFoods(t, r), need = tlNeed(t, r), got = tlCount(t, r), open = V.tlmore && V.tlmore[t + r];
  return '<section class="card tlsec" data-sec="' + r + '"><div class="mhd"><h3><i class="tldot" style="background:' + TL_C[r] + '"></i>' + tlRN(r) + ' <small class="dim">(' + list.length + ')</small></h3>'
    + (need ? '<span class="tlreq' + (got >= need ? ' ok' : '') + '">' + (got >= need ? I('check') + 'اكتمل' : 'اخترت ' + got + ' من ' + need + ' على الأقل') + '</span>' : '<span class="dim">اختياري</span>') + '</div>'
    + (need && got < need ? '<button class="link tlsug" data-act="mfsug" data-k="' + t + '" data-v="' + r + '">' + I('sparkle') + ' اقترح لي الأشهر</button>' : '')
    + (list.length > 12 ? '<input class="inp tlq" type="search" data-tlq="1" placeholder="ابحث في ' + tlRN(r) + '…" aria-label="بحث في ' + tlRN(r) + '">' : '')
    + '<div class="fgrid">' + list.map((f, i) => { const st = m[f[0]]; return '<button class="food ' + (st || '') + (i >= 16 && !open ? ' xtra' : '') + '" data-act="mf" data-k="' + t + '" data-v="' + esc(f[0]) + '" aria-pressed="' + (st ? 'true' : 'false') + '"' + (i >= 16 && !open ? ' hidden' : '') + '><span class="e" aria-hidden="true">' + tlEmo(f[0], r) + '</span><span class="n">' + esc(tlName(f)) + '</span>' + (st ? '<span class="st">' + (st === 'love' ? 'أحب' : 'لا') + '</span>' : '') + '</button>'; }).join('') + '</div>'
    + (list.length > 16 && !open ? '<button class="link" data-act="tlmore" data-v="' + t + r + '">عرض المزيد (' + (list.length - 16) + ')</button>' : '') + '</section>';
}
// ---------- 2.70 «ذوقك في الأكل»: شاشة واحدة، 6 مجموعات بأشهر 8 أولاً + بحث، لمسة = أحب (لكل وجبة يصلح لها الصنف)،
// صف منفصل «مش باكله خالص»، بلا حد أدنى: الناقص يُكمَّل بالأشهر عند الإرسال، ومعاينة حية للوجبات
const TL_POP = { pro: ['صدر دجاج بدون جلد', 'بيضة كاملة', 'فول مدمس', 'جبنة قريش', 'تونة معلبة بالماء', 'سمك بلطي مشوي', 'لحم بقري قليل الدهن', 'طعمية مشوية بالفرن', 'عدس مطبوخ', 'جبنة رومي', 'لحم مفروم (≤10% دهن)', 'سلمون', 'روبيان (جمبري)', 'حمص مسلوق', 'جبنة موزاريلا', 'لحم ديك رومي'],
  carb: ['عيش بلدي (خبز بلدي مصري)', 'أرز أبيض', 'مكرونة سمراء مطبوخة', 'بطاطس مسلوقة', 'شوفان جاف', 'خبز توست', 'عيش فينو', 'بطاطا حلوة مسلوقة', 'أرز بني', 'فريك مطبوخ', 'كشري (بلا صلصة حارة)', 'قلقاس مطبوخ', 'بليلة (قمح مسلوق)'],
  dairy: ['زبادي سادة قليل الدسم', 'حليب قليل الدسم', 'زبادي يوناني خالي الدسم', 'لبنة قليلة الدسم', 'حليب خالي الدسم', 'زبادي كامل الدسم'],
  veg: ['خيار', 'طماطم', 'خس', 'جزر', 'فلفل رومي', 'كوسا', 'ملوخية مطبوخة', 'سبانخ', 'بروكلي', 'باذنجان', 'جرجير', 'بامية مطبوخة'],
  fruit: ['موز', 'تفاح', 'برتقال', 'جوافة', 'مانجو', 'فراولة', 'عنب', 'بطيخ', 'خوخ', 'تين شوكي'],
  fat: ['زيت زيتون', 'لوز', 'طحينة', 'زبدة الفول السوداني', 'أفوكادو', 'زيتون أسود', 'جوز', 'زبدة', 'فول سوداني'] };
const TL_NEVER = ['بيضة كاملة', 'سمك بلطي مشوي', 'حليب قليل الدسم', 'لحم بقري قليل الدهن', 'روبيان (جمبري)', 'باذنجان', 'بامية مطبوخة', 'جبنة رومي'];
const TL_GRP = ['pro', 'carb', 'dairy', 'veg', 'fruit', 'fat'], TL_GN = { fat: 'الدهون الصحية' };
const tlMI = (t) => MEALS.findIndex((m) => m[0] === t);
function tlAllFoods(r) {                            // كل أصناف المجموعة الصالحة لأي وجبة مفعّلة: الأشهر ← بلد العميل ← الباقي
  const cz = tlCC(), R = TL_ROLES.find((x) => x[0] === r)[2], hf = fHid(), mi = tlMeals().map(tlMI), pop = TL_POP[r] || [], pi = (f) => { const i = pop.indexOf(f[0]); return i < 0 ? 999 : i; };
  return DATA.foods.filter((f) => !hf.has(f[0]) && f[2] && mi.some((i) => f[2][i] === '1') && R.includes(f[3]) && !f[5] && (f[4] === 'both' || f[4] === 'intl' || !cz || f[4] === cz))
    .map((f, i) => [f, i]).sort((a, b) => pi(a[0]) - pi(b[0]) || (b[0][4] === cz) - (a[0][4] === cz) || a[1] - b[1]).map((x) => x[0]);
}
function tlSt(n) { const mf = tlP().mfood; let st = ''; tlMeals().forEach((t) => { const v = (mf[t] || {})[n]; if (v === 'no') st = 'no'; else if (v === 'love' && st !== 'no') st = 'love'; }); return st; }
function tlSet(n, v) {                              // أحب: في كل وجبة يصلح لها الصنف؛ لا آكله: في كل الوجبات
  const mf = tlP().mfood, f = DATA.foods.find((x) => x[0] === n); if (!f) return;
  tlMeals().forEach((t) => { const m = mf[t] || (mf[t] = {}); delete m[n]; if (v === 'no' || (v === 'love' && f[2] && f[2][tlMI(t)] === '1')) m[n] = v; });
}
function tlPlan(t) {                                // معاينة الوجبة: اختياراتك أولاً ثم الأشهر حتى الحد الأدنى
  const out = [], mn = TL_MIN[t] || {};
  Object.keys(mn).forEach((r) => { const pool = tlFoods(t, r).filter((f) => tlSt(f[0]) !== 'no'), pop = TL_POP[r] || [], pi = (f) => { const i = pop.indexOf(f[0]); return i < 0 ? 999 : i; };
    const mine = pool.filter((f) => ((tlP().mfood[t] || {})[f[0]]) === 'love'), need = Math.min(mn[r], pool.length);
    mine.slice(0, Math.max(need, 0)).forEach((f) => out.push([f, 0, r]));
    pool.filter((f) => !mine.includes(f)).sort((a, b) => pi(a) - pi(b)).slice(0, Math.max(0, need - mine.length)).forEach((f) => out.push([f, 1, r])); });
  return out;
}
function tlAutoFill() { tlMeals().forEach((t) => { const m = tlP().mfood[t] || (S.p.mfood[t] = {}); tlPlan(t).forEach(([f, s]) => { if (s) m[f[0]] = 'love'; }); }); }
function tlTasteHtml() {
  const chip = (f, r, mode, hide) => { const st = tlSt(f[0]), on = mode === 'no' ? st === 'no' : st === 'love';
    return '<button class="food ' + (mode === 'no' ? (st === 'no' ? 'no' : '') : st) + (hide ? ' xtra' : '') + '" data-act="' + (mode === 'no' ? 'mfno' : 'mf') + '" data-k="all" data-v="' + esc(f[0]) + '" aria-pressed="' + on + '"' + (hide ? ' hidden' : '') + '><span class="e" aria-hidden="true">' + tlEmo(f[0], r) + '</span><span class="n">' + esc(tlName(f)) + '</span>' + (on ? '<span class="st">' + (mode === 'no' ? 'لا' : '✓') + '</span>' : '') + '</button>'; };
  let loves = 0, nos = 0; const seen = {};
  const secs = TL_GRP.map((r) => { const list = tlAllFoods(r); if (!list.length) return ''; const open = V.tlmore && V.tlmore['all' + r], nl = list.filter((f) => tlSt(f[0]) === 'love').length;
    return '<section class="card tlsec tlg" data-sec="' + r + '"><div class="mhd"><h3><i class="tldot" style="background:' + TL_C[r] + '"></i>' + (TL_GN[r] || tlRN(r)) + '</h3>' + (nl ? '<span class="tlreq ok">' + nl + ' ✓</span>' : '') + '</div>'
      + '<div class="fgrid">' + list.map((f, i) => chip(f, r, 'love', i >= 8 && !open)).join('') + '</div>'
      + (list.length > 8 && !open ? '<button class="link tlmo" data-act="tlmore" data-v="all' + r + '">+ ' + (list.length - 8) + ' كمان</button>' : '') + '</section>'; }).join('');
  DATA.foods.forEach((f) => { if (seen[f[0]]) return; seen[f[0]] = 1; const st = tlSt(f[0]); if (st === 'love') loves++; else if (st === 'no') nos++; });
  const hf = fHid(), nv = TL_NEVER.concat(DATA.foods.filter((f) => tlSt(f[0]) === 'no').map((f) => f[0])).filter((n, i, a) => a.indexOf(n) === i && !hf.has(n)).map((n) => DATA.foods.find((f) => f[0] === n)).filter(Boolean);
  const rOf = (f) => (TL_ROLES.find((x) => x[2].includes(f[3])) || ['pro'])[0];
  const prev = tlMeals().map((t) => { const it = tlPlan(t); return it.length ? '<div class="tlpm"><b>' + tlMN(t) + '</b><div class="tlpl">' + it.map(([f, s, r]) => '<span' + (s ? ' class="s"' : '') + '>' + tlEmo(f[0], r) + ' ' + esc(tlName(f)) + '</span>').join('') + '</div></div>' : ''; }).join('');
  return '<h3 class="tlh">ذوقك في الأكل</h3><p class="mut">المس الأكل اللي <b style="color:var(--mint)">بتحبه</b> وبس. مش لازم تختار كتير، اللي ناقص هنكمّله بأشهر الأكلات، وتقدر تغيّره بعدين مع أخصائيك.</p>'
    + '<input class="inp tlq" type="search" data-tlq="all" placeholder="دوّر على أكلة… (مثلاً: شوفان)" aria-label="دوّر على أكلة">'
    + secs + '<p class="tlnone mut" hidden>مالقيناش الأكلة دي. اكتبها لأخصائيك في الشات وهو يضيفها.</p>'
    + (nv.length ? '<section class="card tlsec tlnever"><div class="mhd"><h3>في أكل مش بتاكله خالص؟</h3></div><p class="mut">حساسية أو مش بتحبه، ومش هيظهر في خطتك.</p><div class="fgrid">' + nv.map((f) => chip(f, rOf(f), 'no')).join('') + '</div></section>' : '')
    + '<section class="card tlprev"><h3>وجباتك هتبقى كده</h3><div class="tlkey"><span><i class="k1"></i>من اختيارك</span><span><i class="k2"></i>مقترح، تقدر تغيّره</span></div>' + prev + '</section>'
    + '<p class="tlhint ok">' + (loves ? 'اخترت ' + loves + ' أكلة' + (nos ? ' و' + nos + ' مش بتاكلها' : '') + '. الباقي هنكمّله بالأشهر.' : 'مش لازم تختار حاجة، لو دوست «التالي» هنحط الأشهر.') + '</p>';
}
function tlSubHtml(id) {
  if (id === 'all') return tlTasteHtml();
  if (id === 'in') return '<h3 class="tlh">لنبنِ وجباتك، نبدأ بالفطور</h3>' + tlPlate('B', 190, 1) + '<div class="legend tlleg">' + tlSecs('B').map((r) => '<span><i class="dot" style="background:' + TL_C[r] + '"></i>' + tlRN(r) + '</span>').join('') + '</div>'
    + '<div class="banner info">' + I('sun') + '<span>الفطور الصحي يكون <b>متنوعاً بين مصادر مختلفة</b>. والأفضل أن نبدأ بمصادر <b>البروتين</b> مثل البيض أو الفول أو الجبن.</span></div>';
  const [t, g] = id.split(':'), gs = tlGs(id), ok = tlSubOk(id);
  const title = g ? (g === 'vegfat' ? 'الخضار والدهون التي تحبها في ' + tlMN(t) : 'أضف مصادر ' + tlRN(g) + ' التي تحبها في ' + tlMN(t)) : 'ماذا تحب في ' + tlMN(t) + '؟';
  return tlPlate(t, 120) + '<h3 class="tlh">' + title + '</h3><p class="mut">المس الصنف مرة: <b style="color:var(--mint)">أحبه</b>. مرتين: <b style="color:var(--coral)">لا آكله</b>. ثلاث: عادي.</p>'
    + gs.map((r) => tlSecHtml(t, r)).join('') + '<p class="tlhint' + (ok ? ' ok' : '') + '">' + (ok ? 'ممتاز، يكفي هذا لنفصّل لك الخطة.' : 'نحتاج حداً أدنى من المفضلة في كل قسم لنفصّل لك خطة مناسبة.') + '</p>'
    + (g && TL_TIP[g] ? '<div class="banner info">' + I('heart') + '<span>' + TL_TIP[g] + '</span></div>' : '');
}
function tlMiniWeek(mode) {                          // رسم الأسبوع المصغّر: الصفوف فطور وغداء وعشاء، وكل لون صنف
  const C = ['pro', 'carb', 'dairy', 'veg', 'fat', 'pro', 'carb'].map((r) => TL_C[r]), C2 = ['dairy', 'veg', 'fat', 'pro', 'carb', 'dairy', 'veg'].map((r) => TL_C[r]), C3 = ['fat', 'pro', 'carb', 'dairy', 'veg', 'fat', 'pro'].map((r) => TL_C[r]);
  const row = (a) => a.map((c) => '<i style="background:' + c + '"></i>').join(''), same = (c) => Array(7).fill(c);
  return '<span class="wk" aria-hidden="true">' + (mode === 'fixed' ? row(same(TL_C.carb)) + row(same(TL_C.veg)) + row(same(TL_C.dairy)) : mode === 'varied' ? row(C) + row(C2) + row(C3) : row(same(TL_C.carb)) + row(C2) + row(same(TL_C.dairy))) + '</span>';
}
function tlBmiRange() { const m = (+S.p.height || 165) / 100; return [Math.round(18.5 * m * m), Math.round(24.9 * m * m)]; }
const BQ = {                                       // الأسئلة الأساسية: عرض بنص الأخصائي، وحفظ في حقل ثابت يفهمه «حصة»
  target: (q) => { tlP(); const r = tlBmiRange(), w = +numOnly(S.p.weight) || 0; return inp('target', esc(q.label) + ' (كجم)', 'number', 'inputmode="decimal" placeholder="مثال: ' + Math.min(w || r[1], r[1]) + '"') + '<div class="banner info">' + I('heart') + '<span>الوزن الصحي لطولك بين <b>' + r[0] + '</b> و<b>' + r[1] + '</b> كجم. يمكنك تركه فارغاً ويحدده أخصائيك معك.</span></div>'; },
  week: (q) => { tlP(); const W = { mix: ['فطور وعشاء ثابتان وغداء متنوع', 'أسهل في التحضير، والتنوع في الغداء'], fixed: ['قائمة ثابتة وبدائل', 'نفس الوجبات يومياً مع بدائل تختار منها'], varied: ['أيام مختلفة', 'كل يوم وجبات جديدة'] };
    return '<div class="field">' + lab(q) + '<div class="opts">' + ['mix', 'fixed', 'varied'].map((k) => '<button class="opt' + (S.p.week === k ? ' on' : '') + '" data-act="set" data-k="week" data-v="' + k + '">' + (k === 'mix' ? '<span class="badge">الأنسب لأغلب الناس</span>' : '') + '<span class="orow">' + tlMiniWeek(k) + '<b>' + W[k][0] + '</b></span><span class="d">' + W[k][1] + '</span></button>').join('') + '</div></div>'; },
  real: (q) => { tlP(); return '<div class="field"><span class="lbl">من يطبخ في بيتك؟</span>' + seg('cook', ['me', 'fam', 'out'], S.p.cook, ['أنا', 'أهلي', 'أطلب غالباً']) + '</div><div class="field"><span class="lbl">كم مرة تأكل خارج البيت؟</span>' + seg('out', ['rare', 'some', 'often'], S.p.out, ['نادراً', 'مرة أو مرتين أسبوعياً', 'كثيراً']) + '</div><div class="field"><span class="lbl">هل تصوم؟</span>' + seg('fast', ['no', 'mt', 'rm'], S.p.fast, ['لا', 'الاثنين والخميس', 'رمضان فقط']) + '</div>'; },
  mfoods: () => { const q = tlSeq(); S.tls = Math.max(0, Math.min(q.length - 1, S.tls | 0)); return tlSubHtml(q[S.tls]); },
  freq: (q) => { const f = tlP().freq, tot = f.poultry + f.red + f.fish, row = (k, l, ic) => '<div class="card tlfq"><span aria-hidden="true">' + ic + '</span><b>' + l + '</b><span class="stp"><button data-act="fq" data-k="' + k + '" data-v="-1" aria-label="أنقص ' + l + '">−</button><b>' + f[k] + '</b><button data-act="fq" data-k="' + k + '" data-v="1" aria-label="زد ' + l + '">+</button></span></div>';
    return '<p class="mut">' + esc(q.label) + ' (من 7 أيام، بلا تكرار متتالٍ)</p>' + row('poultry', 'الدجاج', '🍗') + row('red', 'اللحم', '🥩') + row('fish', 'السمك', '🐟') + '<p class="' + (tot === 7 ? 'ok' : 'dim') + '">المجموع ' + tot + ' من 7' + (tot !== 7 ? ' — يضبطه أخصائيك تلقائياً' : '') + (f.red > 3 ? '. اللحم الأحمر يُقيَّد بثلاث مرات أسبوعياً حسب التوصيات.' : '') + '</p>'; },
  scale: (q) => { tlP(); return '<div class="field">' + lab(q) + seg('scale', ['yes', 'mix', 'no'], S.p.scale, ['بالجرام (عندي ميزان)', 'جرامات للحوم والنشويات', 'مقاييس منزلية']) + '</div>'; },
  name: (q) => inp('name', esc(q.label), 'text', 'autocomplete="name"'),
  phone: (q) => inp('phone', esc(q.label), 'tel', 'inputmode="tel" dir="ltr"'),
  sex: (q) => '<div class="field">' + lab(q) + '<div class="two">' + [['ذكر', '♂', 'رجل'], ['أنثى', '♀', 'امرأة']].map((x) => '<button class="opt' + (S.p.sex === x[0] ? ' on' : '') + '" data-act="set" data-k="sex" data-v="' + x[0] + '"><span class="sym" aria-hidden="true">' + x[1] + '</span><b>' + x[2] + '</b></button>').join('') + '</div>' + (S.p.sex ? '' : '<small class="need">اختر: رجل أو امرأة</small>') + '</div>',
  age: (q) => inp('age', esc(q.label), 'number', 'inputmode="numeric"'),
  weight: (q) => inp('weight', esc(q.label), 'number', 'inputmode="decimal"'),
  height: (q) => inp('height', esc(q.label), 'number', 'inputmode="numeric"'),
  bf: (q) => inp('bf', esc(q.label), 'number', 'inputmode="decimal" placeholder="اختياري"'),
  sport: (q) => inp('sport', esc(q.label), 'text', 'placeholder="مثال: كمال أجسام، كرة قدم، جري"'),
  act: (q) => '<div class="field">' + lab(q) + '<div class="acts">' + DATA.activity.map((a, i) => !oOn(q, i) && S.p.act !== i ? '' : '<button class="act' + (S.p.act === i ? ' on' : '') + '" data-act="set" data-k="act" data-v="' + i + '"><span class="bars">' + [0, 1, 2, 3, 4].map((j) => '<i class="' + (j <= i ? 'f' : '') + '" style="height:' + (6 + j * 4) + 'px"></i>').join('') + '</span><span>' + esc(oL(q, i, actDay(i, a))) + '</span></button>').join('') + '</div></div>',
  goal: (q) => '<div class="field">' + lab(q) + '<div class="opts">' + DATA.goals.map((g, i) => goalDay(i) === null || (!oOn(q, i) && S.p.goal !== i) ? '' : '<button class="opt' + (S.p.goal === i ? ' on' : '') + '" data-act="set" data-k="goal" data-v="' + i + '"><b>' + esc(oL(q, i, goalDay(i)[0])) + '</b>' + (goalDay(i)[1] && !(q.ol && q.ol[i]) ? '<span class="d">' + esc(goalDay(i)[1]) + '</span>' : '') + '</button>').join('') + '</div></div>',
  safe: (q) => { const f = S.p.sex === 'أنثى', yn = (k, t) => '<div class="field"><span class="lbl">' + t + '</span>' + seg(k, ['n', 'y'], S.p[k] || '', ['لا', 'نعم']) + '</div>';      // 1.16 أسئلة السلامة (قرار المالك)
    return '<div class="banner warn">' + I('heart') + '<span>' + esc(q.label) + ': تساعد أخصائيك على خطة آمنة لك.</span></div>' + (f && oOn(q, 'preg') ? yn('preg', oL(q, 'preg', 'هل أنتِ حامل أو ترضعين؟')) : '') + (oOn(q, 'dmed') ? yn('dmed', oL(q, 'dmed', 'هل تأخذ إنسولين أو أدوية لخفض السكر؟')) : ''); },
  gphase: (q) => '<div class="field">' + lab(q) + '<div class="chips">' + ((S.cat && S.cat.phases) || []).map((g) => '<button class="chip' + (S.p.gphase === g ? ' on' : '') + '" data-act="set" data-k="gphase" data-v="' + esc(g) + '">' + esc(g) + '</button>').join('') + '</div></div>',
  cond: (q) => '<div class="banner info">' + I('lock') + '<span>بياناتك الصحية تُشفَّر على جوالك ولا يقرؤها إلا أخصائيك.</span></div><div class="field">' + lab(q) + toggles('cond', DATA.conditions, null, q) + '</div>',
  allg: (q) => '<div class="field">' + lab(q) + toggles('allg', DATA.allergens, null, q) + '</div>',
  meds: (q) => '<div class="field">' + lab(q, 'f_meds') + '<textarea class="inp" id="f_meds" data-bind="meds" placeholder="مثال: ميتفورمين 500 ملغ مرتين يومياً">' + esc(S.p.meds) + '</textarea></div>',
  supp: (q) => '<div class="field">' + lab(q, 'f_supp') + '<textarea class="inp" id="f_supp" data-bind="supp" placeholder="مثال: واي بروتين بعد التمرين، كرياتين 5 جم">' + esc(S.p.supp) + '</textarea></div>',
  notes: (q) => '<div class="field">' + lab(q, 'f_notes') + '<textarea class="inp" id="f_notes" data-bind="notes" placeholder="مثال: أعمل بنظام مناوبات ليلية">' + esc(S.p.notes) + '</textarea></div>',
  meals: (q) => '<p class="mut">' + esc(q.label) + '</p>' + MEALS.map((m) => {
    const opts = mealsBy(m[0]), used = S.p.like[m[0]].concat(S.p.nope[m[0]]);
    const sel = (kind, label) => '<select class="inp" data-act="pickmeal" data-k="' + kind + '" data-v="' + m[0] + '" aria-label="' + label + ' ' + m[1] + '"><option value="">' + label + '</option>' + opts.filter((o) => !used.includes(o[0])).map((o) => '<option>' + esc(o[0]) + '</option>').join('') + '</select>';
    const card = (n, kind) => { const b = DATA.bank.find((x) => x[0] === n) || [n, [], '']; return '<div class="pk ' + kind + '">' + I(kind === 'like' ? 'up' : 'down') + '<div class="tx"><b>' + esc(n) + '</b><small>' + esc(b[2]) + '</small></div><button class="x" data-act="unmeal" data-k="' + (kind === 'like' ? 'like' : 'nope') + '" data-m="' + m[0] + '" data-v="' + esc(n) + '" aria-label="إزالة">' + I('x') + '</button></div>'; };
    return '<section class="card msec"><div class="mhd"><span class="mi">' + I(m[2]) + '</span><h3>' + m[1] + '</h3><span class="dim">' + opts.length + ' وجبة</span></div>'
      + sel('like', '＋ وجبة أحبها') + '<div class="pick">' + S.p.like[m[0]].map((n) => card(n, 'like')).join('') + '</div>'
      + sel('nope', '－ وجبة لا أريدها') + '<div class="pick">' + S.p.nope[m[0]].map((n) => card(n, 'nope')).join('') + '</div></section>';
  }).join(''),
  foods: (q) => '<p class="mut">' + esc(q.label) + ': <b style="color:var(--mint)">أحب</b> ثم <b style="color:var(--coral)">لا أحب</b> ثم رجوع.</p>'
    + '<div class="legend"><span><i class="dot" style="background:var(--mint)"></i>أحب ' + foodsOf('love').length + '</span><span><i class="dot" style="background:var(--coral)"></i>لا أحب ' + foodsOf('no').length + '</span></div>' + foodGrid('foodCat', 'foodQ'),
  wake: (q) => '<div class="field">' + lab(q, 'f_wake') + '<input class="inp" id="f_wake" type="time" data-bind="wake" value="' + esc(S.p.wake) + '"></div>',
  sleep: (q) => '<div class="field">' + lab(q, 'f_sleep') + '<input class="inp" id="f_sleep" type="time" data-bind="sleep" value="' + esc(S.p.sleep) + '"></div>',
  nmeals: (q) => '<div class="field">' + lab(q) + (() => { const vs = (SYS === 'g' ? [3, 4, 5, 6, 7] : [3, 4, 5, 6]).filter((n) => oOn(q, n) || +S.p.nmeals === n); return seg('nmeals', vs, S.p.nmeals, vs.map((n) => oL(q, n, String(n)))); })() + '</div>',
  wdays: (q) => '<div class="field">' + lab(q) + '<div class="chips">' + DATA.dayNames.map((d, i) => '<button class="chip' + (S.p.wdays.includes(i) ? ' on' : '') + '" data-act="wday" data-v="' + i + '">' + esc(d) + '</button>').join('') + '</div></div>',
  train: (q) => '<p class="mut">' + esc(q.label) + '</p><div class="trows">' + sched().map((x, i) => {
    const rest = x.type === dayTypes()[0];
    return '<div class="trow' + (rest ? ' rest' : '') + '"><b>' + esc(DATA.dayNames[i]) + '</b><select class="inp" data-sch="' + i + '" aria-label="نوع يوم ' + esc(DATA.dayNames[i]) + '">' + dayTypes().map((t) => '<option' + (t === x.type ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>'
      + (rest ? '' : '<input class="inp" data-schm="' + i + '" data-numf="1" inputmode="numeric" placeholder="دقائق" value="' + esc(x.min || '') + '" aria-label="مدة التدريب بالدقائق"><input class="inp" type="time" data-scht="' + i + '" value="' + esc(x.time || '') + '" aria-label="وقت التدريب">') + '</div>';
  }).join('') + '</div><div class="banner info">' + I('clock') + '<span>يحسب أخصائيك سعرات كل يوم وكربوهيدراته حسب نوع التدريب ومدته.</span></div>'
};
function cqHtml(q) {                               // الأسئلة المخصّصة (يضيفها الأخصائي)
  const v = (S.p.cq || {})[q.id], id = 'cq_' + q.id;
  if (q.type === 'text') return '<div class="field">' + lab(q, id) + '<input class="inp" id="' + id + '" data-cq="' + q.id + '" value="' + esc(v || '') + '"></div>';
  if (q.type === 'long') return '<div class="field">' + lab(q, id) + '<textarea class="inp" id="' + id + '" data-cq="' + q.id + '">' + esc(v || '') + '</textarea></div>';
  if (q.type === 'num') return '<div class="field">' + lab(q, id) + '<div class="row"><input class="inp" id="' + id + '" data-cq="' + q.id + '" data-numf="1" inputmode="decimal" value="' + esc(v || '') + '" style="flex:1">' + (q.unit ? '<span class="dim">' + esc(q.unit) + '</span>' : '') + '</div></div>';
  const btn = (val, text, on, act) => '<button class="chip' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + q.id + '" data-v="' + esc(val) + '">' + (on ? I('check') : '') + esc(text) + '</button>';
  if (q.type === 'one') return '<div class="field">' + lab(q) + '<div class="chips">' + q.opts.map((o) => btn(o, o, v === o, 'cq1')).join('') + '</div></div>';
  if (q.type === 'many') return '<div class="field">' + lab(q) + '<div class="chips">' + q.opts.map((o) => btn(o, o, (v || []).includes(o), 'cqm')).join('') + '</div></div>';
  if (q.type === 'yn') return '<div class="field">' + lab(q) + '<div class="segc">' + [['y', 'نعم'], ['n', 'لا']].map((o) => '<button class="' + (v === o[0] ? 'on' : '') + '" data-act="cq1" data-k="' + q.id + '" data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div></div>';
  if (q.type === 'scale') return '<div class="field">' + lab(q) + '<div class="segc">' + [1, 2, 3, 4, 5].map((n) => '<button class="' + (String(v) === String(n) ? 'on' : '') + '" data-act="cq1" data-k="' + q.id + '" data-v="' + n + '">' + n + '</button>').join('') + '</div></div>';
  return '';
}
// 1.16 لغة يوم العميل (قرار المالك؛ النصوص في docs/team/questionnaire_copy_AR.md للمراجعة). المحفوظ يبقى رقم الترتيب نفسه
const ACT_DAY = ['أغلب يومي جالس: مكتب أو بيت أو سيارة', 'أمشي قليلاً، أو رياضة خفيفة من يوم إلى 3 أيام في الأسبوع', 'أتحرك كثيراً في شغلي، أو أتمرن من 3 إلى 5 أيام', 'شغلي فيه مجهود، أو أتمرن من 6 إلى 7 أيام', 'مجهود بدني شاق كل يوم، أو تمرين مرتين في اليوم'];
const actDay = (i, fb) => (DATA.activity.length === ACT_DAY.length && ACT_DAY[i]) || fb || '';
const GOAL_DAY = [['أنزل وزني بهدوء', 'خطوة خطوة، بدون حرمان'], ['أنزل وزني بوتيرة أسرع', 'التزام أكبر ونتيجة أسرع'], ['أحافظ على وزني', 'أكل متوازن يثبّت وزني'], ['أزيد وزني بهدوء', 'زيادة صحية تدريجية'], ['أزيد وزني بوتيرة أسرع', 'لمن يحتاج زيادة أوضح'], null];
const goalDay = (i) => (DATA.goals.length === GOAL_DAY.length ? GOAL_DAY[i] : [goalLabel(i), '']);
// عنوان الهدف بلا الرقم، إلا إن ترك الحذف عنوانين متطابقين (القرار 5: «زيادة خفيفة (+250)» و«زيادة (+500)»). القيمة المحفوظة رقم الترتيب كما هي
function goalLabel(i) {
  const G = DATA.goals || [], strip = (g) => String(g || '').replace(/[−+]\d+/, '').trim(), t = strip(G[i]), num = (String(G[i] || '').match(/[−+]\d+/) || [''])[0];
  const same = G.map((g, j) => j).filter((j) => strip(G[j]) === t); if (same.length < 2 || !num) return t;
  return t + (t === 'زيادة' && same[0] === i ? ' خفيفة' : '') + ' (' + num + ')';
}
function stepOk(st) {
  return vq(st).every((q) => {
    if (q.b) { if (q.id === 'mfoods') return true;   /* 2.70 بلا حد أدنى: الناقص يُكمَّل بالأشهر عند الإرسال */ if (q.id === 'safe') return (!oOn(q, 'dmed') || !!S.p.dmed) && (S.p.sex !== 'أنثى' || !oOn(q, 'preg') || !!S.p.preg); if (q.id === 'sex') return !!S.p.sex; if (q.id === 'name' || q.id === 'phone') return !!String(S.p[q.id] || '').trim(); if (q.id === 'age' || q.id === 'weight' || q.id === 'height') return +S.p[q.id] > 0; return true; }
    return !q.req || HForms.answered(q, (S.p.cq || {})[q.id]);
  });
}
const WHY = { weight: 'وزنك وطولك يضبطان كمياتك بدقة', height: 'وزنك وطولك يضبطان كمياتك بدقة', act: 'نشاطك يحدّد سعراتك اليومية', goal: 'هدفك يرسم شكل خطتك', cond: 'حالتك الصحية تجعل الخطة آمنة لك', allg: 'حتى لا يظهر في خطتك ما يضرّك', meds: 'بعض الأدوية تؤثر على الأكل', foods: 'ما لا تحبه لا يظهر في خطتك', sleep: 'نومك ووقتك يساعدان في توقيت وجباتك', wake: 'نومك ووقتك يساعدان في توقيت وجباتك' };
function scrWizard() {
  mkForm(); const N = FS.length; if (S.step > N) S.step = N; const s = S.step, st = FS[s - 1];
  const body = vq(st).map((q) => q.b ? (BQ[q.id] ? BQ[q.id](q) : '') : cqHtml(q)).join('');
  const mq = vq(st).some((q) => q.id === 'mfoods') ? tlSeq() : null, sub = mq && S.tls < mq.length - 1;      // اختيار الأكلات: شاشات فرعية قبل الخطوة التالية
  return '<div class="scr qz">' + (mq && S.tls > 0 ? head(esc(st.t), 'tls', S.tls - 1, 'الخطوة ' + s + ' من ' + N + ' • ' + (S.tls + 1) + '/' + mq.length) : head(esc(st.t), 'step', s - 1, 'الخطوة ' + s + ' من ' + N + (mq && mq.length > 1 ? ' • 1/' + mq.length : '')))
    + '<div class="prog"><i style="width:' + Math.round(s / N * 100) + '%"></i></div>'
    + '<div class="scroll"><div class="stack">' + (ZZ_ON() ? '<div class="zzrow"><span class="zzmini">' + Zizo.svg(s === 1 ? { wave: 1 } : s === N ? { eyes: 'happy', mouth: 'laugh' } : { mouth: 'smile', prop: 'paper' }) + '</span><span class="zzs">' + (s === 1 ? 'أهلاً! أنا زيزو 🦊 خطوات قصيرة ونبدأ' : s === N ? 'آخر خطوة! بعدها يجهّز أخصائيك خطتك' : ['ممتاز، كمّل 👏', 'ماشي حلو!', 'قرّبنا 💪'][s % 3]) + '</span></div>' : '') + (() => { const w = [...new Set(vq(st).filter((q) => q.b && WHY[q.id]).map((q) => WHY[q.id]))]; return w.length ? '<p class="why" role="note">' + I('lock') + ' لماذا نسأل؟ ' + w.join(' • ') + '</p>' : ''; })() + (s === 1 && S.pre ? '<div class="banner ok">' + I('check') + '<span>عبّأ أخصائيك بعض بياناتك مسبقاً. راجعها وعدّل إن لزم.</span></div>' : '') + (s === 1 && S.req === 'changes' && S.reqMsg ? '<div class="banner warn">' + I('msg') + '<span><b>' + esc(S.dname) + ':</b> ' + esc(S.reqMsg) + '</span></div>' : '') + body + '</div></div>'
    + '<div class="foot">' + (sub ? '<button class="btn full" data-act="tls" data-v="' + (S.tls + 1) + '" ' + (tlSubOk(mq[S.tls]) ? '' : 'disabled') + '>' + (S.tls ? 'التالي' : 'لنبدأ') + '</button>' : '<button class="btn full" data-act="step" data-v="' + (s + 1) + '" ' + (stepOk(st) ? '' : 'disabled') + '>' + (s === N ? 'مراجعة' : 'التالي') + '</button>') + '</div></div>';
}
function foodGrid(catKey, qKey) {
  const cats = foodCats(), cat = Math.min(S[catKey] || 0, cats.length - 1), q = (S[qKey] || '').trim();
  const hf = fHid(), list = DATA.foods.filter((f) => !hf.has(f[0]) && (q ? f[0].includes(q) : cats[cat][1].includes(f[1])));
  const tabs = '<div class="tabs" role="tablist">' + cats.map((c, i) => '<button class="' + (i === cat && !q ? 'on' : '') + '" data-act="cat" data-k="' + catKey + '" data-v="' + i + '">' + esc(c[0]) + '</button>').join('') + '</div>';
  const grid = '<div class="fgrid">' + list.slice(0, 80).map((f) => { const st = S.p.food[f[0]]; return '<button class="food ' + (st || '') + '" data-act="food" data-v="' + esc(f[0]) + '" aria-pressed="' + (st ? 'true' : 'false') + '">' + (st === 'love' ? I('up') : st === 'no' ? I('down') : '') + esc(f[0]) + '</button>'; }).join('') + (list.length ? '' : '<p class="dim">لا صنف بهذا الاسم.</p>') + '</div>';
  return '<label class="srch">' + I('sparkle') + '<input id="fq_' + catKey + '" data-q="' + qKey + '" placeholder="ابحث عن صنف…" value="' + esc(S[qKey]) + '"></label>' + tabs + grid;
}
function foodCats() { return S.cat && S.cat.fcats ? S.cat.fcats.map((n, i) => [n, [i]]) : CATS; }   // نظام الجرامات: فئات أغذيته
function bqText(q) {                               // نص الإجابة الأساسية في شاشة المراجعة
  const p = S.p, lk = foodsOf('love'), no = foodsOf('no');
  switch (q.id) {
    case 'weight': return p.weight ? p.weight + ' كجم (مؤشر الكتلة ' + bmi() + ')' : ''; case 'height': return p.height ? p.height + ' سم' : ''; case 'age': return p.age ? p.age + ' سنة' : '';
    case 'bf': return p.bf ? p.bf + '%' : ''; case 'act': return oL(q, p.act, actDay(p.act, DATA.activity[p.act] || '')); case 'goal': return oL(q, p.goal, goalDay(p.goal) ? goalDay(p.goal)[0] : goalLabel(p.goal));
    case 'safe': return (p.sex === 'أنثى' ? 'حامل أو مرضع: ' + (p.preg === 'y' ? 'نعم' : 'لا') + ' • ' : '') + 'أدوية سكر: ' + (p.dmed === 'y' ? 'نعم' : 'لا');
    case 'cond': return p.cond.join('، ') || 'لا'; case 'allg': return p.allg.join('، ') || 'لا';
    case 'meals': { const ml = MEALS.reduce((a, m) => a + p.like[m[0]].length, 0), mn = MEALS.reduce((a, m) => a + p.nope[m[0]].length, 0); return ml + ' وجبة تحبها • ' + mn + ' لا تريدها'; }
    case 'foods': return 'تحب: ' + (lk.slice(0, 6).join('، ') || '—') + (lk.length > 6 ? ' و' + (lk.length - 6) + ' غيرها' : '') + ' • لا تحب: ' + (no.slice(0, 6).join('، ') || '—');
    case 'target': return p.target ? p.target + ' كجم' : 'يحدده أخصائيك'; case 'week': return { mix: 'فطور وعشاء ثابتان وغداء متنوع', varied: 'أيام مختلفة', fixed: 'قائمة ثابتة وبدائل' }[p.week] || '';
    case 'real': return ({ me: 'أطبخ بنفسي', fam: 'يطبخ أهلي', out: 'أطلب غالباً' }[p.cook] || '') + ' • ' + ({ rare: 'نادراً خارج البيت', some: 'خارج البيت مرة أو مرتين', often: 'خارج البيت كثيراً' }[p.out] || '');
    case 'mfoods': return tlMeals().map((t) => MEALS.find((m) => m[0] === t)[1] + ': ' + Object.keys((p.mfood || {})[t] || {}).filter((n) => p.mfood[t][n] === 'love').length).join(' • ') + ' صنفاً تحبه';
    case 'freq': return p.freq ? 'دجاج ' + p.freq.poultry + ' • لحم ' + p.freq.red + ' • سمك ' + p.freq.fish : '';
    case 'scale': return { yes: 'بالجرام', mix: 'جرامات للحوم والنشويات', no: 'مقاييس منزلية' }[p.scale] || '';
    case 'nmeals': return p.nmeals + ' وجبات'; case 'wdays': return p.wdays.map((i) => DATA.dayNames[i]).join('، ') || 'لا تمرين';
    case 'train': { const t = sched().map((x, i) => x.type === dayTypes()[0] ? '' : DATA.dayNames[i] + ': ' + x.type + (x.min ? ' ' + x.min + 'د' : '') + (x.time ? ' ' + x.time : '')).filter(Boolean); return t.length ? t.join(' • ') : 'لا تدريب'; }
    default: return String(p[q.id] == null ? '' : p[q.id]);
  }
}
function scrReview() {
  mkForm(); const N = FS.length;
  const sec = (st, i) => '<section class="card rv"><div class="rh"><h3>' + esc(st.t) + '</h3><button class="link" data-act="step" data-v="' + (i + 1) + '">تعديل</button></div><dl class="kv">'
    + vq(st).map((q) => { const t = q.b ? bqText(q) : HForms.answerText(q, (S.p.cq || {})[q.id]); return t ? '<dt>' + esc(q.label) + '</dt><dd' + (q.id === 'phone' ? ' dir="ltr" style="text-align:right"' : '') + '>' + esc(t) + '</dd>' : ''; }).join('') + '</dl></section>';
  return '<div class="scr qz">' + head('راجع بياناتك', 'step', N) + '<div class="scroll"><div class="stack">' + FS.map(sec).join('')
    + '<label class="consent"><input type="checkbox" id="consent" data-act="consent" ' + (S.consent ? 'checked' : '') + '><span>أوافق على حفظ بياناتي الصحية مشفّرة ومشاركتها مع ' + esc(S.dname) + ' فقط لإعداد خطتي ومتابعتي.</span></label>'
    + '</div></div><div class="foot"><button class="btn full" data-act="submit" ' + (S.consent && !V.busy ? '' : 'disabled') + '>' + I('send') + (V.busy ? ' جارٍ الإرسال…' : ' أرسل إلى أخصائيك') + '</button></div></div>';
}
function intakeQA() { mkForm(); const out = []; FS.forEach((st) => vq(st).forEach((q) => { if (q.b) return; const t = HForms.answerText(q, (S.p.cq || {})[q.id]); if (t) out.push([q.label, t]); })); return out; }
// ---------- «اختيار نظامي» (0.42): أسئلة قصيرة — سؤال واحد في كل صفحة — ثم الأمثل + بديلان من مكتبة أخصائيك مع المتوقع
if (window.RL && window.READYLIB_INDEX) RL.use(window.READYLIB_INDEX);
const rqBase = () => ({ sex: S.p.sex, age: +numOnly(String(S.p.age || '')) || 0, weight: +numOnly(String(S.p.weight || '')) || 0, height: +numOnly(String(S.p.height || '')) || 0, act: S.p.act != null && S.p.act !== '' ? +S.p.act : null });
const rqQs = () => RL.questions(S.rq.a, rqBase());
function rqCard(compact) {
  return '';      // 3.18 (قرار المالك): الخطط الجاهزة اتشالت من «زنها Pro»، فالعميل مش بيختار نظام من مكتبتها
  if (!window.RL || !RL.idx) return '';
  const rq = S.rq, pk = rq && rq.pick && RL.plan(rq.pick);
  if (rq && rq.sentAt) return '<section class="card rqcard"><b>' + I('check') + ' أرسلت اختياراتك لأخصائيك</b><p class="dim">' + (pk ? 'اخترت: ' + esc(RL.label(pk)) : 'سيختار لك أخصائيك النظام الأنسب') + '</p><button class="link" data-act="rqStart">تعديل الإجابات</button></section>';
  return '<section class="card rqcard"><b>🧭 ساعد أخصائيك يختار نظامك</b><p class="dim">' + (compact ? 'أسئلة قصيرة (دقيقة واحدة) نقترح بعدها النظام الأنسب لك من مكتبة أخصائيك.' : 'أجب أسئلة قصيرة — سؤال في كل صفحة — ونقترح لك الأمثل وبديلين مع النتيجة المتوقعة، ثم يعتمد أخصائيك.') + '</p><button class="btn sm" data-act="rqStart">ابدأ (دقيقة واحدة)</button></section>';
}
function scrQuiz() {
  const rq = S.rq, qs = rqQs();
  if (rq.i >= qs.length) return scrQuizRes();
  const q = qs[rq.i], P = RL.norm(rqBase(), rq.a), v = rq.a[q.id], opts = q.type === 'num' ? [] : RL.optsOf(q, rq.a, rqBase());
  const pct = Math.round(rq.i / qs.length * 100);
  let body;
  if (q.type === 'num') body = '<div class="rqnum"><input class="inp" id="rqIn" type="number" inputmode="decimal" min="' + q.min + '" max="' + q.max + '" value="' + esc(v || '') + '" aria-label="' + esc(q.q) + '"><span>' + esc(q.unit || '') + '</span></div>';
  else body = '<div class="rqopts" role="' + (q.type === 'many' ? 'group' : 'radiogroup') + '">' + opts.map((o) => { const on = q.type === 'many' ? (v || []).includes(o[0]) : String(v) === o[0]; return '<button class="rqo' + (on ? ' on' : '') + '" role="' + (q.type === 'many' ? 'checkbox' : 'radio') + '" aria-checked="' + on + '" data-act="rqOpt" data-v="' + esc(o[0]) + '">' + (o[2] ? '<span class="rqi" aria-hidden="true">' + o[2] + '</span>' : '') + '<span>' + esc(o[1]) + '</span>' + (on ? I('check') : '') + '</button>'; }).join('')
    + (q.type === 'many' ? '<button class="rqo none' + (v && !v.length ? ' on' : '') + '" role="checkbox" aria-checked="' + !!(v && !v.length) + '" data-act="rqOpt" data-v="__none"><span>' + esc(q.none || 'لا شيء') + '</span></button>' : '') + '</div>';
  const can = q.type === 'num' ? +v >= q.min && +v <= q.max : q.type === 'many' ? Array.isArray(v) : v != null && v !== '';
  return '<div class="scr rq">' + head(esc(q.q), 'rqBack', '', 'سؤال ' + (rq.i + 1) + ' من ' + qs.length) + '<div class="rqbar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>'
    + '<div class="scroll"><div class="stack">' + (q.sub ? '<p class="mut">' + esc(q.sub) + '</p>' : '') + body + '</div></div>'
    + (q.type === 'one' ? '' : '<div class="foot"><button class="btn full" data-act="rqNext" ' + (can ? '' : 'disabled') + '>التالي</button></div>') + '</div>';
}
function scrQuizRes() {
  const r = RL.recommend(S.rq.a, rqBase()), li = (a) => a.map((t) => '<li>' + esc(t) + '</li>').join('');
  const cards = r.top.map((x, i) => '<section class="card rqres' + (i === 0 ? ' best' : '') + '"><div class="rqh"><span class="tag">' + (i === 0 ? '⭐ الأنسب لك' : 'بديل ' + i) + '</span><b>' + esc(x.name) + '</b></div><p class="dim">' + esc(x.label) + ' • ' + esc(x.region) + '</p>'
    + '<div class="banner ok">' + I('trend') + '<span><b>المتوقع:</b> ' + esc(x.expect.head || '') + '</span></div><ul class="rqli">' + li(x.expect.lines.slice(0, -1)) + li(x.why) + '</ul>' + (x.caut.length ? '<div class="banner warn">' + I('alert') + '<span>' + x.caut.map(esc).join(' • ') + '</span></div>' : '')
    + '<button class="btn ' + (i === 0 ? '' : 'sec ') + 'full" data-act="rqPick" data-v="' + esc(x.id) + '">' + (S.rq.pick === x.id ? I('check') + ' اخترته' : 'أختار هذا النظام') + '</button></section>').join('');
  return '<div class="scr rq">' + head('نظامك المقترح', 'rqBack', '', 'من مكتبة أخصائيك') + '<div class="scroll"><div class="stack">'
    + r.refer.map((t) => '<div class="banner warn">' + I('alert') + '<span>' + esc(t) + '</span></div>').join('') + r.warn.map((t) => '<div class="banner info">' + I('alert') + '<span>' + esc(t) + '</span></div>').join('')
    + cards + '<p class="dim small">الأرقام تقديرية للاسترشاد؛ أخصائيك يراجع اختيارك ويعتمده أو يعدّله، ثم تصلك خطتك هنا.</p>'
    + '<button class="btn sec full" data-act="rqPick" data-v="">لا أعرف — خلّي أخصائيي يختار</button><button class="link" data-act="rqRestart">إعادة الأسئلة</button></div></div></div>';
}
function rqSend(pick) {
  const r = RL.recommend(S.rq.a, rqBase()); S.rq.pick = pick; S.rq.sentAt = now(); S.rqOpen = false;
  send({ t: 'rq', ans: S.rq.a, pick: pick || '', top: r.top.map((x) => x.id), ts: now() });
  toast(pick ? 'أُرسل اختيارك لأخصائيك ليعتمده' : 'أُرسلت إجاباتك لأخصائيك');
}
function rqOpt(v) {
  const qs = rqQs(), q = qs[S.rq.i]; if (!q) return;
  if (q.type === 'many') { const cur = Array.isArray(S.rq.a[q.id]) ? S.rq.a[q.id] : []; S.rq.a[q.id] = v === '__none' ? [] : cur.includes(v) ? cur.filter((x) => x !== v) : cur.concat([v]); render(); return; }
  S.rq.a[q.id] = v; render(); setTimeout(() => { if (S.rqOpen && rqQs()[S.rq.i] && rqQs()[S.rq.i].id === q.id) { S.rq.i++; render(); } }, RM ? 0 : 220);
}
function scrSent() {
  const st = S.req, ch = st === 'changes', ok = st === 'approved';
  if (st === 'rejected' || S.removed) return '<div class="scr"><div class="scroll"><div class="stack" style="padding-top:26px"><div class="empty"><div class="ei" style="color:var(--coral)">' + I('alert') + '</div><h1>توقف الربط مع أخصائيك</h1><p class="mut">لا يمكن إرسال بيانات جديدة من هذا الحساب. تواصل مع أخصائيك إن كان ذلك خطأ، وسيرسل لك رابطاً جديداً.</p></div><button class="btn sec full" data-act="wipe">حذف بياناتي من هذا الجوال</button></div></div></div>';
  const step = (cls, t, d) => '<div><i class="' + cls + '">' + (cls === 'ok' ? I('check') : '') + '</i><div><b>' + t + '</b><div class="dim">' + d + '</div></div></div>';
  return '<div class="scr"><div class="scroll"><div class="stack" style="padding-top:26px">'
    + '<div class="empty">' + (ZZ_ON() ? zzArt(ch ? { prop: 'paper', mouth: 'calm' } : ok ? { wave: 1, eyes: 'happy', mouth: 'laugh', anim: 'jump' } : { wave: 1, mouth: 'smile' }) : '<div class="ei" style="background:rgba(111,227,169,.15);color:var(--mint)">' + I(ch ? 'msg' : ok ? 'check' : 'send') + '</div>') + '<h1>' + (ch ? 'أخصائيك طلب تعديلاً' : ok ? 'اعتمدك أخصائيك' : 'وصل طلبك إلى أخصائيك') + '</h1><p class="mut">' + (ch ? 'اقرأ الملاحظة ثم عدّل بياناتك وأعد الإرسال.' : ok ? 'يجهّز خطتك الآن، وتصلك هنا فور إرسالها.' : 'سيراجع بياناتك ويجهّز خطتك. ستصلك هنا مع إشعار.') + '</p></div>'
    + (ch ? '<div class="banner warn">' + I('msg') + '<span><b>' + esc(S.dname) + ':</b> ' + esc(S.reqMsg) + '</span></div><button class="btn full" data-act="step" data-v="1">تعديل بياناتي</button>' : '')
    + '<div class="card tl">' + step('ok', 'أُرسلت بياناتك', 'مشفّرة إلى ' + esc(S.dname))
    + step(ok ? 'ok' : 'now', ok ? 'اعتمدك أخصائيك' : 'قيد المراجعة', ok ? 'رقم ملفك ' + esc(S.code) : 'عادة خلال يوم عمل')
    + step(ok ? 'now' : '', 'خطتك الأولى', 'تظهر هنا يوماً بيوم') + '</div>'
    + rqCard(true) + panCard(true) + installCard('sent') + notifCard(false) + '<p class="sync">' + (S.outbox.length ? 'بانتظار الإنترنت لإرسال ' + S.outbox.length + ' عنصر…' : 'يُتحقق من الجديد تلقائياً كل نصف دقيقة') + '</p>'
    + '<button class="btn sec full" data-act="chat" style="position:relative">' + I('msg') + ' راسل أخصائيك' + (S.unreadC ? '<span class="nb" style="position:absolute;top:-6px;left:-6px;min-width:20px;height:20px;border-radius:10px;background:var(--coral);color:#3a0d05;font-size:13px;display:grid;place-items:center">' + S.unreadC + '</span>' : '') + '</button>'
    + '<button class="btn sec full" data-act="refresh">' + I('reset') + ' تحقق الآن</button>'
    + '</div></div></div>';
}

// ---------- التطبيق بعد وصول الخطة
// ---- 0.80: خمسة تبويبات (اليوم، رحلتي، استكشف، نسختي، أنا). التبويبات الداخلية القديمة تبقى كما هي وتُجمَّع في مجموعات
// 2.51: الرئيسية بلا تبويبات علوية؛ «أنا» يجمع تقدّمي وملفي الصحي وتفضيلاتي والإعدادات
const TGRP = [['today', 'home', 'الرئيسية', ['today']], ['plan', 'cal', 'خطتي', ['plan']], ['feed', 'news', 'تثقيف', ['feed', 'lib']], ['me', 'user', 'أنا', ['me', 'progress', 'file', 'prefs']]];
const TSUB = { me: [['progress', 'تقدّمي'], ['file', 'ملفي الصحي'], ['prefs', 'تفضيلاتي'], ['me', 'الإعدادات']], feed: [['feed', 'التثقيف'], ['lib', 'مكتبة التمارين']] };
function scrApp() {
  if (!{ today: 1, plan: 1, prefs: 1, progress: 1, feed: 1, file: 1, lib: 1, me: 1 }[S.tab]) S.tab = 'today';
  const T = { today: T2() ? tabToday2 : tabToday, plan: tabPlan, prefs: tabPrefs, progress: tabProgress, feed: tabFeed, me: tabMe, file: tabFile, lib: tabLib }, g = TGRP.find((x) => x[3].includes(S.tab)), sub = g && TSUB[g[0]];
  const segHtml = sub ? '<div class="segc ptseg subseg" role="tablist" aria-label="أقسام ' + g[2] + '">' + sub.map((x) => '<button role="tab" class="' + (S.tab === x[0] ? 'on' : '') + '" aria-selected="' + (S.tab === x[0]) + '" data-act="sub" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' : '';
  const body = (T[S.tab] ? segHtml + T[S.tab]() : tabToday());
  const tb = TGRP.map((t) => { const on = t[3].includes(S.tab); return '<button class="' + (on ? 'on' : '') + (on && V.tp === t[0] ? ' pop' : '') + '" data-act="tab" data-v="' + t[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + I(t[1]) + '<span>' + t[2] + '</span>' + (t[0] === 'feed' && fdNew() ? '<span class="nb" aria-label="' + fdNew() + ' جديد">' + fdNew() + '</span>' : '') + '</button>'; }); const tbH = (typeof aiTabFab === 'function' ? aiTabFab(tb) : tb).join('');      // 1.55: زر مساعد الطعام في منتصف الشريط
  const lb = S.tab === 'plan' && gateOpen() ? logBar() : '';           // 2.50: في الرئيسية صار جزءاً من «مهمتك الآن»
  const wm = S.wm && (S.tab === 'today' || S.tab === 'plan') ? '<div class="wmk" aria-hidden="true">' + Array(18).fill('<span>' + esc(S.wm) + '</span>').join('') + '</div>' : '';   // 0.51: علامة مائية باسم العميل على الجدول
  return '<div class="scr hasTabs' + (lb ? ' hasLog' : '') + (T2() ? ' t2' : '') + '">' + wm + '<div class="scroll"><div class="stack">' + (S.removed ? '<div class="banner warn">' + I('alert') + '<span>أوقف أخصائيك ربط حسابك؛ خطتك الحالية تبقى معروضة لكن لا تصله متابعتك.</span></div>' : '') + body + '</div></div>' + lb + '<nav class="tabbar" aria-label="التنقل">' + tbH + '</nav></div>';
}

// ---------- 0.58: ترويسة «اليوم» الحيّة (مشهد يتبع وقت اليوم والثيم) وبطاقة «مهمتك الآن»
const TOD = {
  morning: { g: 'صباح الخير', sky: ['#4f73c9', '#f1a98b', '#ffd9a0'], sun: [84, 118], sc: '#fff1c0', moon: 0 },
  noon: { g: 'نهارك سعيد', sky: ['#2b8fd6', '#55c3e6', '#bdf0f0'], sun: [170, 46], sc: '#fff7d6', moon: 0 },
  evening: { g: 'مساء النور', sky: ['#4a3c8f', '#d9607a', '#ffb36b'], sun: [262, 122], sc: '#ffd27a', moon: 0 },
  night: { g: 'ليلة هادئة', sky: ['#070f2e', '#101b4d', '#22347f'], sun: [250, 50], sc: '#f4f1e0', moon: 1 }
};
const todOf = (h) => h >= 4 && h < 11 ? 'morning' : h < 16 ? 'noon' : h < 20 ? 'evening' : 'night';
function dayStreak() {                                    // أيام متتالية سجّل فيها صنفاً واحداً على الأقل (اليوم يُحتسب إن سُجّل فيه، وإلا نبدأ من أمس)
  let n = 0; const d = new Date(), has = (x) => { const L = S.log[dkey(x)]; return !!(L && L.ck && Object.keys(L.ck).length); };
  if (!has(d)) d.setDate(d.getDate() - 1);
  for (let i = 0; i < 400 && has(d); i++) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function sceneSvg(tod, egy) {
  const T = TOD[tod], x = T.sun[0], y = T.sun[1]; let s = '<svg viewBox="0 0 340 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="scsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T.sky[0] + '"/><stop offset=".62" stop-color="' + T.sky[1] + '"/><stop offset="1" stop-color="' + T.sky[2] + '"/></linearGradient></defs><rect width="340" height="170" fill="url(#scsk)"/>';
  if (T.moon) { [[40, 26], [96, 54], [150, 20], [204, 62], [300, 34], [322, 84], [124, 90], [58, 82]].forEach((p, i) => { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? 1 : 1.6) + '" fill="#fff" opacity="' + (i % 2 ? .6 : .9) + '"/>'; }); s += '<circle cx="' + x + '" cy="' + y + '" r="32" fill="#fff" opacity=".08"/><path transform="translate(' + (x - 12) + ' ' + (y - 16) + ')" d="M14 0a16 16 0 1 0 12 26 13 13 0 0 1-12-26z" fill="' + T.sc + '"/>'; }
  else { s += '<circle cx="' + x + '" cy="' + y + '" r="44" fill="' + T.sc + '" opacity=".18"/><circle cx="' + x + '" cy="' + y + '" r="25" fill="' + T.sc + '" opacity=".35"/><circle cx="' + x + '" cy="' + y + '" r="14" fill="' + T.sc + '"/>'; }
  if (egy) s += '<path d="M0 170V138Q80 130 170 136T340 132V170z" class="sc2"/><path d="M150 152 215 84 280 152zM232 152 282 104 332 152zM96 152 128 120 160 152z" class="sc1"/><path d="M52 152V100l7-14 7 14v52z" class="sc1"/><path d="M0 170V152Q90 144 170 150T340 148V170z" class="sc1"/><path d="M20 162q8-4 16 0t16 0M120 164q8-4 16 0t16 0M250 162q8-4 16 0t16 0" fill="none" stroke="#3fe0cf" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>';
  else s += '<path d="M0 170V118Q70 92 140 114T270 106T340 118V170z" class="sc2"/><path d="M0 170V144Q90 120 170 140T340 134V170z" class="sc1"/><path d="M160 140c0-22 2-32 4-44M164 98c-12-10-22-8-28-2M164 98c10-12 22-10 30-4M164 98c-6-14-4-24 0-30" fill="none" stroke="var(--bg)" stroke-width="3" stroke-linecap="round"/>';
  return s + '</svg>';
}
// ---- 0.81: خلفية صوتية بشرية بلا آلات (اختيارية، مغلقة افتراضياً). مولِّد همهمات صوتية (mmm) بلا كلمات بالتركيب الصوتي (Formant) كصوت تجريبي إلى أن تُعتمد تسجيلات بشرية مرخّصة
const snd = () => (S.snd = S.snd || { on: 0, vol: 0.5, ask: 0 });
const SND = { ctx: null, m: null, playing: false, quiet: false, chords: { classic: [146.83, 220, 293.66, 369.99], rose: [130.81, 196, 261.63, 329.63], sun: [146.83, 220, 293.66, 369.99], pulse: [123.47, 185, 246.94, 311.13], firoz: [138.59, 207.65, 277.18, 349.23], sadu: [130.81, 196, 261.63, 311.13] } };
const SND_SRC = {};                       // روابط التسجيلات البشرية المعتمدة شرعياً (all أو لكل ثيم)؛ فارغة الآن فلا يظهر الخيار للعملاء
const sndDev = () => { try { return !!navigator.webdriver || localStorage.getItem('hx_snd_dev') === '1'; } catch (e) { return false; } };   // المولِّد البرمجي للتجارب فقط ولا يصل العملاء
const sndSrc = () => SND_SRC[(window.HxTheme && HxTheme.get()) || 'classic'] || SND_SRC.all || '';
const sndAvail = () => !!sndSrc() || sndDev();
function sndPrayerQuiet(cm) { if (!isMus()) return false; const P = prNow(); if (!P) return false; if (cm == null) { const n = new Date(); cm = n.getHours() * 60 + n.getMinutes(); } return ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].some((k) => cm >= P[k] - 10 && cm <= P[k] + 15); }   // صمت تام قبل الأذان بعشر دقائق وبعده بربع ساعة
function sndGain(t) { if (SND.el) SND.el.volume = Math.max(0, Math.min(1, t / 0.45)); else if (SND.ctx && SND.m) SND.m.gain.setTargetAtTime(t, SND.ctx.currentTime, 0.6); }
function sndInit() {
  if (SND.ctx) return true; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  const c = SND.ctx = new AC(), m = SND.m = c.createGain(), cp = c.createDynamicsCompressor(); m.gain.value = 0; m.connect(cp); cp.connect(c.destination); SND.an = c.createAnalyser(); SND.an.fftSize = 2048; cp.connect(SND.an);
  const th = (window.HxTheme && HxTheme.get()) || 'classic';
  (SND.chords[th] || SND.chords.classic).forEach((f, i) => {
    const vg = c.createGain(); vg.gain.value = 0.34; const mix = c.createGain(); mix.gain.value = 0.5; vg.connect(m);
    [[260, 3.6], [900, 0.7], [2200, 0.12]].forEach(([fq, ga]) => { const bf = c.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = fq; bf.Q.value = fq < 400 ? 4.5 : 3; const fg = c.createGain(); fg.gain.value = ga; mix.connect(bf); bf.connect(fg); fg.connect(vg); });
    [[f, 'sawtooth'], [f * 1.004, 'sawtooth'], [f * 0.5, 'sine']].forEach(([fr, ty]) => { const o = c.createOscillator(); o.type = ty; o.frequency.value = fr; const vb = c.createOscillator(); vb.frequency.value = 5 + i * 0.3; const vd = c.createGain(); vd.gain.value = fr * 0.003; vb.connect(vd); vd.connect(o.frequency); const fs = c.createGain(); fs.gain.value = ty === 'sine' ? 0.6 : 0.25; o.connect(fs); fs.connect(mix); o.start(); vb.start(); });
    const lf = c.createOscillator(); lf.frequency.value = 0.08 + i * 0.031; const ld = c.createGain(); ld.gain.value = 0.26; lf.connect(ld); ld.connect(vg.gain); lf.start();
  });
  return true;
}
function sndTarget() { if (sndPrayerQuiet()) return 0; const q = document.querySelector('.wvf iframe, video, .adx, .alm'); return q ? 0.015 : snd().vol * 0.45; }
function sndPlay() {
  if (!snd().on || !sndAvail()) return; const src = sndSrc();
  if (src) { if (!SND.el) { SND.el = new Audio(src); SND.el.loop = true; SND.el.preload = 'auto'; SND.el.volume = 0; } SND.el.play().then(() => { SND.playing = true; sndGain(sndTarget()); }).catch(() => { }); SND.playing = true; let k = 0; clearInterval(SND.fd); SND.fd = setInterval(() => { k++; sndGain(sndTarget() * Math.min(1, k / 12)); if (k > 12) clearInterval(SND.fd); }, 200); return; }
  if (!sndInit()) return; const c = SND.ctx; try { c.resume(); } catch (e) { } SND.m.gain.cancelScheduledValues(c.currentTime); SND.m.gain.setTargetAtTime(sndTarget(), c.currentTime, 0.9); SND.playing = true; }
function sndStop() { if (SND.el) { SND.playing = false; clearInterval(SND.fd); let v = SND.el.volume; SND.fd = setInterval(() => { v = Math.max(0, v - 0.1); SND.el.volume = v; if (v <= 0) { clearInterval(SND.fd); SND.el.pause(); } }, 90); return; } if (!SND.ctx) { SND.playing = false; return; } const c = SND.ctx; SND.m.gain.cancelScheduledValues(c.currentTime); SND.m.gain.setTargetAtTime(0, c.currentTime, 0.35); SND.playing = false; setTimeout(() => { if (!SND.playing) try { c.suspend(); } catch (e) { } }, 1600); }
document.addEventListener('pointerdown', () => { if (S && snd().on && !SND.playing && document.visibilityState === 'visible') sndPlay(); }, true);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sndStop(); else if (S && snd().on) sndPlay(); });
setInterval(() => { if (S && SND.playing) sndGain(sndTarget()); }, 700);
const sndBtn = () => !sndAvail() ? '' : '<button class="sndb" data-act="sndt" aria-pressed="' + !!snd().on + '" aria-label="' + (snd().on ? 'إيقاف الصوت الخلفي' : 'تشغيل صوت خلفي هادئ') + '">' + I(snd().on ? 'vol' : 'mute') + '</button>';
// ---- 0.85: إذاعة القرآن الكريم (بث مباشر) للمسلم، من «اليوم»؛ الصوت من المحطة /radio/quran (تحويل https) ولا يُسجَّل ولا يُخزَّن
const RAD = { a: null, on: 0, busy: 0 };
function radStop() { if (RAD.a) { try { RAD.a.pause(); RAD.a.removeAttribute('src'); RAD.a.load(); } catch (e) { } } RAD.on = 0; RAD.busy = 0; }
function radToggle() {
  if (RAD.on || RAD.busy) { radStop(); render(); return; }
  if (typeof sndStop === 'function') try { sndStop(); } catch (e) { }
  if (!RAD.a) { RAD.a = new Audio(); RAD.a.preload = 'none'; RAD.a.addEventListener('playing', () => { RAD.on = 1; RAD.busy = 0; render(); }); RAD.a.addEventListener('error', () => { if (RAD.busy || RAD.on) { RAD.on = 0; RAD.busy = 0; toast('تعذّر تشغيل الإذاعة الآن. تأكد من الإنترنت وحاول بعد قليل.'); render(); } }); }
  RAD.busy = 1; RAD.a.src = '/radio/quran'; const p = RAD.a.play(); if (p && p.catch) p.catch(() => { }); render();
}
function radioCard() {
  if (DEMO || !isMus()) return '';
  return '<section class="card radc"><button class="radbtn' + (RAD.on ? ' on' : '') + '" data-act="radio" aria-pressed="' + !!RAD.on + '" aria-label="' + (RAD.on ? 'إيقاف إذاعة القرآن الكريم' : 'تشغيل إذاعة القرآن الكريم') + '">' + I(RAD.on ? 'pause' : 'play') + '</button><span style="flex:1"><b>📻 إذاعة القرآن الكريم</b><small class="dim">' + (RAD.busy ? 'جارٍ الاتصال…' : RAD.on ? 'بث مباشر الآن' : 'بث مباشر • يستمر والتطبيق مفتوح') + '</small></span>' + (RAD.on ? '<span class="radeq" aria-hidden="true"><i></i><i></i><i></i></span>' : '') + '</section>';
}
function sndInvite() { if (!sndAvail() || snd().on || snd().ask) return ''; return '<section class="card stack sndi"><h3>' + I('vol') + ' تحب خلفية صوتية هادئة؟</h3><p class="mut">أصوات بشرية بلا آلات تعطي التطبيق حياة. تُوقَف بضغطة، ولا تعمل مع الفيديو والأذان والأذكار. </p><div class="row"><button class="btn" data-act="sndask" data-v="1">شغّلها</button><button class="btn sec" data-act="sndask" data-v="0">ليس الآن</button></div></section>'; }
function sndCard() { if (!sndAvail()) return ''; return '<section class="card stack"><div class="row" style="justify-content:space-between"><div><b>صوت خلفي هادئ</b><div class="dim">أصوات بشرية بلا آلات</div></div><input type="checkbox" class="sw" data-act="sndt" aria-label="صوت خلفي"' + (snd().on ? ' checked' : '') + '></div><label class="dim" for="sndV">مستوى الصوت</label><input type="range" id="sndV" data-snd-vol="1" min="0" max="100" value="' + Math.round(snd().vol * 100) + '" aria-label="مستوى الصوت"></section>'; }
function sceneHeader(first, d) {
  const tod = todOf(new Date().getHours()), egy = window.HxTheme && HxTheme.get() === 'firoz', st = dayStreak();
  return '<section class="scn" data-tod="' + tod + '">' + sceneSvg(tod, egy) + '<div class="hello"><div class="av sm">' + esc(first.charAt(0) || '؟') + '</div><div style="flex:1;min-width:0"><div class="dim">' + esc(DATA.dayNames[d] || '') + '</div><h2>' + TOD[tod].g + ' ' + esc(first) + '</h2></div>'
    + (st ? '<span class="stk" aria-label="' + st + (st === 1 ? ' يوم متتالٍ' : ' أيام متتالية') + '">' + I('flame') + '<b>' + st + '</b></span>' : '') + sndBtn() + chatBtn() + '</div>' + zzMini().replace('class="zzmini"', 'class="zzmini zzscn"') + '</section>';
}

// ---- 0.65: اختصارات أيقونة التطبيق (?a=meal|water|chat|wheel)، رقم الوجبات المتبقية على الأيقونة، والعدّ التنازلي للوجبة القادمة
try { const q = new URLSearchParams(location.search).get('a'); if (['meal', 'water', 'chat', 'wheel'].includes(q)) { V.act = q; history.replaceState(null, '', location.pathname); } } catch (e) { }
function actMaybe() {
  if (!V.act || !S || !K || V.screen !== '' || S.screen !== 'app' || !S.plan) return; const a = V.act; V.act = null;
  if (a === 'meal') { S.tab = 'today'; setTimeout(() => { const e = $('.msn'); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 150); }
  else if (a === 'water') { S.tab = 'today'; const L = dl(TODAY); L.water = (L.water || 0) + 1; queueLog(dkey(new Date())); toast('كوب جديد 💧 ' + L.water + ' من ' + hWaterGoal()); }
  else if (a === 'chat') { S.chat = true; }
  else if (a === 'wheel') { S.tab = 'today'; WHL.shown = true; const w = whs(); if (w.day === dkey(new Date()) && w.cat >= 0) setTimeout(() => whOpen('card'), 200); else if (whx() && whCats().length) setTimeout(() => whOpen('wheel'), 200); }
  render();
}
function mcLeft(t, cm) {
  const m = hm2m(t); if (m == null) return ''; if (cm == null) { const d = new Date(); cm = d.getHours() * 60 + d.getMinutes(); } const diff = m - cm;
  const h = (n) => n === 1 ? 'ساعة' : n === 2 ? 'ساعتان' : n + ' ساعات', mn = (n) => n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتان' : n <= 10 ? n + ' دقائق' : n + ' دقيقة', span = (x) => { const H = Math.floor(x / 60), R = x % 60; return (H ? h(H) : '') + (H && R ? ' و' : '') + (R ? mn(R) : ''); };
  return diff > 0 ? 'بعد ' + span(diff) : diff >= -30 ? 'حان وقتها الآن' : 'متأخرة ' + (-diff >= 60 ? Math.floor(-diff / 60) + ' س' : -diff + ' د');   // 2.50: أقصر وبلون التنبيه
}
function badgeSync() {
  if (!S || !navigator.setAppBadge) return; let n = 0;
  if (S.plan && S.screen === 'app') { const L = S.log[dkey(new Date())] || { ck: {}, skip: {} }; dayPlan(TODAY).slots.forEach((s, i) => { if (s.lines.length && !(L.skip || {})[i] && !s.lines.every((l, li) => (L.ck || {})[i + '_' + li])) n++; }); }
  n += zcN(); if (V.badge === n) return; V.badge = n;
  try { (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => { }); } catch (e) { }
}
setInterval(() => { document.querySelectorAll('.mcd[data-t]').forEach((e) => { e.textContent = mcLeft(e.dataset.t); e.classList.toggle('late', /^متأخرة/.test(e.textContent)); }); }, 30000);
function missionCard(d) {                                  // أول وجبة لم تُسجَّل، ثم الماء؛ وبعدهما رسالة إنجاز
  if (!gateOpen()) return '';
  const L = dl(d), dp = dayPlan(d), slots = dp.slots; let si = -1;
  for (let i = 0; i < slots.length; i++) { if (!L.skip[i] && slots[i].lines.length && !slots[i].lines.every((l, li) => L.ck[i + '_' + li])) { si = i; break; } }
  if (si >= 0) { const s = slots[si], first = s.lines[0] ? lineT(s.lines[0]) : '';
    return '<section class="card msn"><div class="mis"><span class="mic">' + I('check') + '</span><div style="flex:1;min-width:0"><small>مهمتك الآن</small><h3>سجّل ' + esc(s.name) + '</h3>' + (s.time ? '<span class="mcd' + (/^متأخرة/.test(mcLeft(s.time)) ? ' late' : '') + '" data-t="' + esc(hm12(s.time)) + '">' + mcLeft(s.time) + '</span>' : '') + '<p class="dim">' + esc(s.time || '') + (s.kcal ? ' • ' + s.kcal + ' سعرة' : '') + (first ? ' • ' + esc(first) : '') + '</p></div></div><div class="msbtns"><button class="btn" data-act="whole" data-v="' + si + '">' + I('check') + ' أكلتها كاملة</button>' + (dp.free ? '' : '<button class="btn sec" data-act="swapGo">' + I('swap') + ' بدّلت صنف</button>') + '</div>' + msLog() + '</section>'; }
  const g = hWaterGoal(), w = L.water || 0;
  if (w < g) return '<section class="card msn"><div class="mis"><span class="mic">' + I('glass') + '</span><div style="flex:1;min-width:0"><small>مهمتك الآن</small><h3>اشرب كوباً من الماء</h3><p class="dim">' + w + ' من ' + g + ' أكواب</p></div></div><button class="btn full" data-act="water" data-v="' + (w + 1) + '">' + I('drop') + ' شربت كوباً</button>' + msLog() + '</section>';
  return '<section class="card msn done"><div class="mis"><span class="mic">' + I('check') + '</span><div style="flex:1;min-width:0"><small>مهمتك الآن</small><h3>أحسنت، أنجزت مهام اليوم</h3><p class="dim">وجباتك وماؤك كاملة. استرح، وغداً نكمل.</p></div></div>' + msLog() + '</section>';
}
function msLog() {                                         // 2.50: «سجّل يومك» داخل «مهمتك الآن» بعد 6 م أو بعد نصف الأصناف (نفس قرار logBar)، و«أُرسل اليوم — عدّل» بعد الإرسال
  if (!S.plan) return ''; const L = dl(TODAY), [done, n] = itemsOfDay(TODAY), pct = n ? done / n * 100 : 0, hr = new Date(now()).getHours();
  if (L.sub) return '<button class="btn sm sec full mslog" data-act="logOpen">' + I('check') + ' أُرسل اليوم — عدّل</button>';
  return hr >= 18 || pct >= 50 ? '<button class="btn sec full mslog" data-act="logOpen">' + I('send') + ' سجّل يومك وأرسله لأخصائيك</button>' : '';
}

// ---------- 1.34 «زيزو» شخصية زنها (الاجتماع 10، م1): تحية الرأس، الانتظار، الاستبيان، الحالات الفارغة، الاحتفالات، تسجيل الوجبة والماء. يُخفى من «أنا»
// لا يظهر في محتوى العبادة ولا داخل جدول الخطة ولا يرد في المحادثة. نصوصه تحيات وتشجيع فقط
const ZZ_ON = () => !!(window.Zizo && S && !S.zzOff);
const zzTod = () => { const h = new Date().getHours(); return h < 5 ? 'n' : h < 12 ? 'm' : h < 17 ? 'a' : h < 22 ? 'e' : 'n'; };
function zzMini() { if (!ZZ_ON()) return ''; const t = zzTod(), o = t === 'm' ? { wave: 1, hat: 'sun' } : t === 'n' ? { eyes: 'sleep', mouth: 'calm', zzz: 1, anim: 'sleep' } : t === 'e' ? { mouth: 'calm' } : { mouth: 'smile' }; return '<button class="zzmini" data-act="zzTap" aria-label="زيزو">' + Zizo.svg(o) + '</button>'; }
function zzArt(o) { return '<div class="zzart">' + Zizo.svg(o) + '</div>'; }
function zzAfterCk(si) {
  if (!ZZ_ON()) return; const d = TODAY, L = dl(d), sl = dayPlan(d).slots, [done, n] = itemsOfDay(d), k = dkey(new Date());
  if (n && done === n && S.zzDay !== k) { S.zzDay = k; save(); setTimeout(() => Zizo.say({ prop: 'trophy', eyes: 'happy', mouth: 'laugh', anim: 'dance', sparkle: 1 }, 'يوم كامل! 🎉 فخور بيك', 5200), 60); return; }
  const s = sl[si]; if (s && s.lines.length && s.lines.every((l, li) => L.ck[si + '_' + li])) setTimeout(() => Zizo.say({ prop: 'plate', mouth: 'smile', anim: 'nod' }, 'أحسنت! ' + s.name + ' ✓'), 60);
}
const ZZ_LAUGH = ['هههه! بتزغزغني 😆', 'أنا سامعك بودان كبيرة 👂', 'يلا نكمّل يومنا سوا 💚', 'أنا هنا لو احتجت تشجيع 🦊'];
function zzCard() { return '<section class="card stack"><div class="zzrow"><span class="zzmini">' + (window.Zizo ? Zizo.svg({ wave: 1 }) : '') + '</span><div style="flex:1;min-width:0"><h3>زيزو رفيقك</h3><p class="dim">يحيّيك ويحتفل معك بإنجازاتك. تقدر تخفيه متى شئت.</p></div><input type="checkbox" class="sw" data-act="zzTog" aria-label="أظهر زيزو"' + (S.zzOff ? '' : ' checked') + '></div></section>'; }
// ---------- 0.59: رسوم الحالات الفارغة (تتبع ألوان الثيم) وأيقونات الوجبات
function emptyArt(k) {
  if (ZZ_ON()) { const P = { weight: { prop: 'scale' }, news: { prop: 'paper' }, chat: { prop: 'phone' }, ach: { prop: 'trophy', eyes: 'happy', mouth: 'laugh' } }[k]; if (P) return '<div class="ea">' + zzArt(P) + '</div>'; }
  const A = {
    weight: '<rect x="30" y="20" width="60" height="52" rx="14" fill="var(--mint)" fill-opacity=".16" stroke="var(--mint)" stroke-width="2"/><path d="M44 44a16 16 0 0 1 32 0" fill="none" stroke="var(--mint)" stroke-width="2.4" stroke-linecap="round"/><path d="M60 44l6-9" stroke="var(--amber)" stroke-width="2.4" stroke-linecap="round"/><path d="M8 80c20 0 24-10 44-10s28 8 60 0" fill="none" stroke="var(--line2)" stroke-width="2" stroke-dasharray="4 5"/><circle cx="112" cy="72" r="4" fill="var(--amber)"/>',
    news: '<rect x="26" y="18" width="62" height="58" rx="6" fill="var(--sky)" fill-opacity=".14" stroke="var(--sky)" stroke-width="2"/><path d="M88 28v44a8 8 0 0 0 16 0V34" fill="none" stroke="var(--sky)" stroke-width="2.2" stroke-linecap="round"/><path d="M36 32h30M36 42h40M36 52h26" stroke="var(--mut)" stroke-width="2.4" stroke-linecap="round"/><path d="M72 64c2-3 4-3 6 0-2 3-4 3-6 0z" fill="var(--amber)"/>',
    chat: '<rect x="14" y="16" width="62" height="34" rx="14" fill="var(--mint)" fill-opacity=".16" stroke="var(--mint)" stroke-width="2"/><path d="M26 50l-4 12 14-12" fill="var(--mint)" fill-opacity=".16" stroke="var(--mint)" stroke-width="2" stroke-linejoin="round"/><rect x="48" y="42" width="58" height="30" rx="14" fill="var(--amber)" fill-opacity=".18" stroke="var(--amber)" stroke-width="2"/><circle cx="64" cy="57" r="2.6" fill="var(--amber)"/><circle cx="77" cy="57" r="2.6" fill="var(--amber)"/><circle cx="90" cy="57" r="2.6" fill="var(--amber)"/>',
    ach: '<path d="M60 14l10 20 22 3-16 16 4 22-20-11-20 11 4-22-16-16 22-3z" fill="var(--amber)" fill-opacity=".2" stroke="var(--amber)" stroke-width="2.2" stroke-linejoin="round"/><path d="M34 80h52" stroke="var(--line2)" stroke-width="2.4" stroke-linecap="round"/><circle cx="60" cy="40" r="4" fill="var(--mint)"/>'
  };
  return '<div class="ea"><svg viewBox="0 0 120 90" aria-hidden="true">' + A[k] + '</svg></div>';
}
function mealIc(name) { const n = String(name || ''), k = /فطور|إفطار|افطار|صباح/.test(n) ? 'cup' : /سناك|تصبيرة|وجبة خفيفة/.test(n) ? 'apple' : /عشاء/.test(n) ? 'moonbowl' : /غداء|غذاء/.test(n) ? 'utensils' : ''; return k ? '<span class="mti">' + I(k) + '</span>' : ''; }

// ================= 0.60: عجلة الرسالة اليومية (مرة واحدة يومياً عند أول فتح) — الرسائل في wheel_msgs.js (المعتمد فقط)
const WHL = { shown: false, spin: false, rot: 0 };
const whx = () => window.HX_WHEEL || null;
function whs() { if (!S.wh) S.wh = { on: true, nat: '', day: '', cat: -1, idx: -1, seen: {}, fav: [], noQ: false, last: -1 }; return S.wh; }
const whDia = () => { const w = whx(); return (w && w.dia[whs().nat]) || 'msa'; };
const whDay = () => Math.floor(Date.now() / 864e5);
function whCond(c) {
  const L = S.log[dkey(new Date())] || { ck: {}, water: 0 };
  return c === 'meal' ? Object.keys(L.ck || {}).length > 0 : c === 'st3' ? dayStreak() >= 3 : c === 'water' ? (L.water || 0) >= hWaterGoal() : c === 'wt' ? (S.weights || []).length >= 2 : true;
}
function whList(ci) { const w = whx(), id = w.cats[ci].id, m = w.msgs[id]; return Array.isArray(m) ? m : (m[whDia()] || m.msa || []); }
const hijriM = () => { try { return +new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric' }).format(new Date()); } catch (e) { return 0; } };
const whDayOk = (d) => d === 5 ? new Date().getDay() === 5 : d === 'ram' ? isMus() && hijriM() === 9 : true;
const whOkM = (m) => m.a === 1 && (!m.c || whCond(m.c)) && (!m.d || whDayOk(m.d));
function whCats() { const w = whx(), q = whs().noQ || !isMus(); return w ? w.cats.map((c, i) => i).filter((i) => !(q && w.cats[i].id === 'quran') && whList(i).filter((m) => m.a === 1).length >= w.min) : []; }
function whText(ci, mi) {
  const m = whList(ci)[mi]; if (!m) return null; const id = whx().cats[ci].id;
  if (id === 'hero') return { t: (S.p.sex === 'ذكر' ? m.m : m.f).replace('{n}', dayStreak()) };
  return { t: m.t, s: m.s || '', ref: m.ref || '', tf: m.tf || '', x: m.x || '', w: m.w || '' };
}
function whPick() {
  const w = whs(), cs = whCats(); if (!cs.length) return null; const day = whDay();
  const pool = cs.filter((c) => c !== w.last), cs2 = pool.length ? pool : cs, ci = cs2[Math.floor(Math.random() * cs2.length)], L = whList(ci);
  let ok = L.map((m, i) => i).filter((i) => whOkM(L[i])), fresh = ok.filter((i) => !(w.seen[ci + '_' + i] && day - w.seen[ci + '_' + i] < 30));
  if (!fresh.length) fresh = ok; if (!fresh.length) return null;
  // «عاش يا بطل»: ما انطبق شرطه على العميل اليوم يتقدّم على العام
  if (whx().cats[ci].id === 'hero') { const cond = fresh.filter((i) => L[i].c); if (cond.length) fresh = cond; }
  const sea = fresh.filter((i) => L[i].d); if (sea.length) fresh = sea;                  // رسالة اليوم الموسمية (الجمعة، رمضان) تتقدّم إن وُجدت
  return { ci, mi: fresh[Math.floor(Math.random() * fresh.length)] };
}
function whIc(k) { const w = whx(); return k === 'star8' ? '<path d="M5 5h14v14H5z"/><path d="M12 1.5 22.5 12 12 22.5 1.5 12z"/>' : k === 'lamp' ? '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>' : k === 'peak' ? '<path d="M3 20 9 9l4 6 3-4 5 9z"/><path d="M9 9V4l4 1.5L9 7"/>' : k === 'star' ? '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>' : k === 'shield' ? '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="m9 12 2 2 4-4"/>' : '<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>'; }
const whSvg = (k) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + whIc(k) + '</svg>';
const WH_BRK = '<svg class="brk" viewBox="0 0 18 56" aria-hidden="true"><path d="M5 2C14 13 14 43 5 54 9.5 43 9.5 13 5 2Z" fill="currentColor"/><circle cx="12.5" cy="28" r="1.9" fill="currentColor"/></svg>';
const WH_ORN = '<div class="orn" aria-hidden="true">' + '<svg viewBox="0 0 24 12"><path d="M4 6c0-3.6 3.6-3.6 6 0s6 3.6 6 0-3.6-3.6-6 0-6 3.6-6 0z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'.repeat(5) + '</div>';
function whCardHtml(ci, mi, actions) {
  const c = whx().cats[ci], d = whText(ci, mi); if (!d) return ''; const w = whs(), fav = w.fav.includes(ci + '_' + mi);
  const head = '<div class="whc-h"><span class="whc-i">' + whSvg(c.ic) + '</span><div><b>' + esc(c.name) + '</b><small>رسالة اليوم</small></div></div>';
  let body = '';
  if (c.id === 'arab') body = '<div class="whc-b ct"><p class="whc-t serif">' + esc(d.t) + '</p><p class="whc-n">— ' + esc(d.s) + '</p>' + (d.w ? '<p class="whc-w"><b>ماذا أفعل؟</b>' + esc(d.w) + '</p>' : '') + '</div>';
  else if (c.id === 'book') body = '<div class="whc-b"><div class="whc-q" aria-hidden="true">”</div><p class="whc-t">' + esc(d.t) + '</p><p class="whc-a">' + whSvg('book') + esc(d.s) + '</p>' + (d.w ? '<p class="whc-w"><b>ماذا أفعل؟</b>' + esc(d.w) + '</p>' : '') + '</div>';
  else if (c.id === 'quran') body = '<div class="whc-b ct"><div class="whc-v">' + WH_BRK + '<p class="whc-ay">' + esc(d.t).replace(/۝/g, '<span class="ayn" aria-hidden="true"></span>') + '</p>' + WH_BRK + '</div><p class="whc-rf">' + esc(d.ref) + '</p>' + WH_ORN + '<p class="whc-tf"><b>رسالتك</b>' + esc(d.tf) + '</p>' + (d.w ? '<p class="whc-w"><b>ماذا أفعل؟</b>' + esc(d.w) + '</p>' : '') + WH_ORN + '</div>';
  else if (c.id === 'self') body = '<div class="whc-b rel"><span class="whc-no" aria-hidden="true">لا</span><p class="whc-t b">' + esc(d.t) + '</p>' + (d.x ? '<p class="whc-x">' + esc(d.x) + '</p>' : '') + '</div>';
  else if (c.id === 'chal') body = '<div class="whc-b"><span class="whc-tag">تحدّي اليوم</span><p class="whc-t b">' + esc(d.t) + '</p></div>';
  else body = '<div class="whc-b"><p class="whc-t b">' + esc(d.t) + '</p></div>';
  const foot = actions ? '<div class="whc-f"><button class="btn" data-wh="close">' + (c.id === 'chal' ? 'قبلت التحدي' : 'شكراً') + '</button><button class="btn sec" data-wh="fav" aria-pressed="' + fav + '" aria-label="' + (fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة') + '">' + (fav ? '★' : '☆') + '</button><button class="btn sec" data-wh="share" aria-label="مشاركة كصورة">' + I('send') + '</button></div>' : '';
  return '<article class="whc whc-' + c.id + '" style="--deep:' + c.deep + ';--acc:' + c.acc + '" aria-label="' + esc(c.name) + '">' + head + body + foot + '</article>';
}
function whWheelSvg(cs) {
  const w = whx(), n = cs.length, st = 360 / n, pt = (a, r) => { const t = a * Math.PI / 180; return [150 + r * Math.sin(t), 150 - r * Math.cos(t)]; };
  let s = '<defs><radialGradient id="whrim" cx="50%" cy="50%" r="50%"><stop offset="92%" stop-color="#16265f"/><stop offset="100%" stop-color="#0c1740"/></radialGradient></defs><circle cx="150" cy="150" r="149" fill="url(#whrim)" stroke="#ffd27a" stroke-opacity=".7" stroke-width="2"/><g id="whrot">';
  cs.forEach((ci, i) => {
    const c = w.cats[ci], p0 = pt(i * st - st / 2, 132), p1 = pt(i * st + st / 2, 132);
    s += '<g class="seg" data-i="' + i + '"><path d="M150 150 L' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + ' A132 132 0 0 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + 'Z" fill="' + c.deep + '" stroke="' + c.acc + '" stroke-opacity=".55" stroke-width="1.5"/>'
      + '<g transform="rotate(' + (i * st) + ' 150 150)"><g transform="translate(138 28)" fill="none" stroke="' + c.acc + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + whIc(c.ic) + '</g><text x="150" y="68" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff">' + c.l1 + '</text><text x="150" y="85" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff">' + c.l2 + '</text></g></g>';
  });
  for (let k = 0; k < 18; k++) { const q = pt(k * 20, 141); s += '<circle class="lamp" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.6" fill="#ffd27a" style="animation-delay:' + (k % 6 * .35) + 's"/>'; }
  return s + '</g><circle cx="150" cy="150" r="27" fill="#0b1330" stroke="#ffd27a" stroke-opacity=".8" stroke-width="2"/><g transform="translate(138 138)" fill="none" stroke="#ffd27a" stroke-width="1.6" stroke-linejoin="round">' + whIc('star8') + '</g>';
}
function whOpen(mode) {              // mode: 'wheel' | 'card'
  const old = document.getElementById('whl'); if (old) old.remove(); const w = whs(), el = document.createElement('div'); el.id = 'whl'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'رسالة اليوم');
  WHL.cs = whCats(); WHL.rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (mode === 'card' && w.cat >= 0) el.innerHTML = '<div class="whs wcard show">' + whCardHtml(w.cat, w.idx, true) + '</div>';
  else if (!w.nat) el.innerHTML = '<div class="whs"><div class="eyebrow">رسالة اليوم</div><h2 class="ask">من أي بلد أنت؟</h2><p class="dim" style="max-width:19em">لنختار لك لهجة الرسائل. تغيّرها لاحقاً من «الإعدادات».</p><div class="chips whnat">' + whx().countries.map((x) => '<button class="chip" data-wh="nat" data-v="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div><button class="btn ghost" data-wh="later">لاحقاً</button></div>';
  else el.innerHTML = '<div class="whs wheel"><div class="eyebrow">رسالة اليوم</div><h2 class="ask" id="whask">لفّ العجلة لتلقي رسالتك</h2><div class="whbox"><svg class="whptr" viewBox="0 0 30 36" id="whptr" aria-hidden="true"><path d="M15 34 4 12a12 12 0 1 1 22 0z" fill="#ffd27a" stroke="#7a5a1c" stroke-width="2"/><circle cx="15" cy="11" r="4" fill="#0b1330"/></svg><svg viewBox="0 0 300 300" id="whsvg" aria-hidden="true">' + whWheelSvg(WHL.cs) + '</svg></div><div class="whbtns"><button class="btn" id="whspin" data-wh="spin">' + (WHL.rm ? 'اكشف رسالتك' : 'لفّ العجلة') + '</button><button class="btn ghost" data-wh="later">لاحقاً</button></div></div><div class="whs wcard" id="whcard"></div>';
  document.body.appendChild(el); WHL.spin = false; const b = el.querySelector('.btn'); if (b && !('ontouchstart' in window)) try { b.focus({ preventScroll: true }); } catch (e) { }
  el.className = WHL.rm ? 'rm' : '';
}
function whMaybe() {
  try { if (navigator.webdriver && !localStorage.getItem('hx_wheel_e2e')) return; } catch (e) { }          // الاختبارات الآلية لا تُحجب بالعجلة إلا إن طلبتها
  if (WHL.shown || !S || !K || V.screen !== '' || S.screen !== 'app' || S.tab !== 'today' || S.chat || document.getElementById('whl') || document.getElementById('alm')) return;
  const w = whs(), x = whx(); if (!x || !w.on || w.day === dkey(new Date()) || !whCats().length) return;
  WHL.shown = true; setTimeout(() => { if (S && V.screen === '' && !document.getElementById('whl')) whOpen('wheel'); }, 450);
}
function whSpin() {
  if (WHL.spin) return; const el = document.getElementById('whl'), w = whs(); if (!el) return; const pk = whPick(); if (!pk) return; WHL.spin = true;
  const ix = WHL.cs.indexOf(pk.ci), n = WHL.cs.length, st = 360 / n; $('#whspin').disabled = true; el.querySelectorAll('[data-wh="later"]').forEach((b) => { b.hidden = true; });
  const finish = () => { w.day = dkey(new Date()); w.cat = pk.ci; w.idx = pk.mi; w.last = pk.ci; w.seen[pk.ci + '_' + pk.mi] = whDay(); save(); send({ t: 'whl', c: whx().cats[pk.ci].id }); whReveal(pk); };
  if (WHL.rm) { $('#whask').textContent = 'رسالتك جاهزة'; setTimeout(finish, 250); return; }
  $('#whask').textContent = '…'; const jitter = Math.random() * st * .6 - st * .3, cur = ((WHL.rot % 360) + 360) % 360, delta = (((360 - ix * st + jitter) - cur) % 360 + 360) % 360, total = 360 * 5 + delta, start = WHL.rot, dur = 4600;
  const under = (a) => Math.floor((((-a % 360) + 360) % 360 + st / 2) / st) % n; let t0 = null, last = under(start), g = document.getElementById('whrot');
  const frame = (ts) => {
    if (!document.getElementById('whl')) return; if (t0 === null) t0 = ts; const p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4); WHL.rot = start + total * e; g.setAttribute('transform', 'rotate(' + WHL.rot + ' 150 150)');
    const u = under(WHL.rot); if (u !== last) { last = u; const pt = document.getElementById('whptr'); if (pt && pt.animate) pt.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-24deg)' }, { transform: 'rotate(0)' }], { duration: 150, easing: 'ease-out' }); if (navigator.vibrate) try { navigator.vibrate(6); } catch (e2) { } }
    if (p < 1) requestAnimationFrame(frame); else { const box = el.querySelector('.whbox'); box.classList.add('win'); box.querySelector('.seg[data-i="' + ix + '"]').classList.add('won'); $('#whask').textContent = whx().cats[pk.ci].name; setTimeout(finish, 900); }
  };
  requestAnimationFrame(frame);
}
function whReveal(pk) {
  const el = document.getElementById('whl'); if (!el) return; const c = el.querySelector('#whcard'); c.innerHTML = whCardHtml(pk.ci, pk.mi, true); el.querySelector('.whs.wheel').classList.add('gone'); requestAnimationFrame(() => c.classList.add('show'));
  const b = c.querySelector('[data-wh="close"]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { } render();
}
function whClose() { const el = document.getElementById('whl'); if (!el) return; el.classList.add('out'); setTimeout(() => { el.remove(); render(); }, WHL.rm ? 20 : 330); }
function whShare() {
  const w = whs(); if (w.cat < 0) return; const c = whx().cats[w.cat], d = whText(w.cat, w.idx); if (!d) return; const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 1350); gr.addColorStop(0, c.deep); gr.addColorStop(1, '#0b1330'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1350);
  g.strokeStyle = c.acc; g.globalAlpha = .5; g.lineWidth = 3; g.strokeRect(36, 36, 1008, 1278); g.globalAlpha = 1; g.direction = 'rtl'; g.textAlign = 'center';
  const wrap = (txt, x, y, mw, lh) => { const ws = String(txt).split(' '); let line = ''; ws.forEach((wd) => { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > mw && line) { g.fillText(line, x, y); y += lh; line = wd; } else line = t; }); g.fillText(line, x, y); return y + lh; };
  g.fillStyle = c.acc; g.font = '700 46px sans-serif'; g.fillText(c.name, 540, 150); g.fillStyle = '#fff'; d.t = String(d.t).replace(/۝/g, '  •  '); g.font = '700 ' + (c.id === 'quran' ? 64 : 58) + 'px "Hissa Quran","Amiri Quran","Hissa Amiri",serif'; let y = wrap(d.t, 540, 380, 880, c.id === 'quran' ? 120 : 100);
  g.font = '500 40px sans-serif'; g.fillStyle = 'rgba(255,255,255,.88)'; if (d.tf) y = wrap(d.tf, 540, y + 40, 860, 70); if (d.w) { g.fillStyle = c.acc; y = wrap('ماذا أفعل؟ ' + d.w, 540, y + 30, 860, 64); g.fillStyle = 'rgba(255,255,255,.88)'; } if (d.s || d.ref) { g.fillStyle = c.acc; g.font = '600 36px sans-serif'; g.fillText(d.s || d.ref, 540, y + 40); }
  g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '600 38px sans-serif'; g.fillText('حصتي', 540, 1260);
  cv.toBlob((bl) => { if (!bl) return; const f = new File([bl], 'hissati-message.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(() => { }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'hissati-message.png'; document.body.appendChild(a); a.click(); a.remove(); } }, 'image/png');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('#whl [data-wh]'); if (!b || !S) return; const k = b.dataset.wh, w = whs();
  if (k === 'spin') whSpin(); else if (k === 'later') { WHL.shown = true; whClose(); } else if (k === 'close') whClose(); else if (k === 'share') whShare();
  else if (k === 'nat') { w.nat = b.dataset.v; S.p.nat = w.nat; save(); whOpen('wheel'); }
  else if (k === 'fav') { const id = w.cat + '_' + w.idx, i = w.fav.indexOf(id); if (i >= 0) w.fav.splice(i, 1); else w.fav.push(id); save(); const on = w.fav.includes(id); b.setAttribute('aria-pressed', on); b.textContent = on ? '★' : '☆'; }
});
function whChip() {
  const w = whs(), x = whx(); if (!x || w.day !== dkey(new Date()) || w.cat < 0 || !whText(w.cat, w.idx)) return '';
  return '<button class="whchip" data-act="whOpen" style="--acc:' + x.cats[w.cat].acc + '">' + whSvg(x.cats[w.cat].ic) + '<span>رسالة اليوم · ' + esc(x.cats[w.cat].name) + '</span></button>';
}
function whCard() {
  const w = whs(), x = whx(); if (!x) return ''; const fav = w.fav.filter((id) => { const [c, m] = id.split('_'); return whText(+c, +m); });
  return '<section class="card stack"><h3>' + I('sparkle') + ' عجلة رسالة اليوم</h3><label class="whrow"><span>أفتح العجلة عند أول دخول كل يوم</span><input type="checkbox" data-act="whTog" ' + (w.on ? 'checked' : '') + '></label>'
    + '<div><div class="dim" style="margin-bottom:6px">الديانة (تحدّد ظهور الأذان والأذكار والقرآن)</div><div class="chips">' + [['م', 'مسلم'], ['ك', 'مسيحي'], ['ن', 'لا أحدد']].map((r) => '<button class="chip' + ((S.p.rel || 'م') === r[0] ? ' on' : '') + '" data-act="relSet" data-v="' + r[0] + '">' + r[1] + '</button>').join('') + '</div></div>'
    + '<label class="whrow"><span>أخفِ رسائل القرآن</span><input type="checkbox" data-act="whQ" ' + (w.noQ ? 'checked' : '') + '></label>'
    + '<div><div class="dim" style="margin-bottom:6px">بلدك (يحدّد لهجة «عاش يا بطل»)</div><div class="chips">' + x.countries.map((c) => '<button class="chip' + (w.nat === c ? ' on' : '') + '" data-act="whNat" data-v="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div></div>'
    + (fav.length ? '<div><div class="dim" style="margin-bottom:6px">رسائلي المفضلة</div>' + fav.map((id) => { const [c, m] = id.split('_').map(Number), d = whText(c, m); return '<button class="whfav" data-act="whFavOpen" data-v="' + id + '"><b style="color:' + x.cats[c].acc + '">★</b> ' + esc(d.t.length > 60 ? d.t.slice(0, 58) + '…' : d.t) + '</button>'; }).join('') + '</div>' : '') + '</section>';
}

// ================= 0.64: «تحدي العادات السبع» — ٧ أيام لتطوير الذات (عادة كل يوم)، مستوحى من أفكار كتاب «العادات السبع للناس الأكثر فعالية» (ستيفن كوفي)، والصياغة لنا
const SD7 = [
  { k: 'step', n: 'كن مبادراً', why: 'لا تنتظر الظروف أن تتغير: ركّز على ما تستطيع التحكم فيه اليوم.', t: ['اكتب ٣ أشياء في يدك اليوم وشيئاً ليس في يدك', 'اختر شيئاً مما في يدك وابدأ به الآن', 'حين يضايقك موقف، خذ ثلاثة أنفاس قبل أن تردّ'], q: 'ما الذي بادرتَ به اليوم؟' },
  { k: 'goal', n: 'ابدأ والنهاية في ذهنك', why: 'اعرف إلى أين تريد أن تصل لتختار الخطوة الصحيحة.', t: ['اكتب جملة تصف الشخص الذي تريد أن تكونه بعد سنة', 'اكتب هدفاً واحداً واضحاً لهذا الشهر', 'قرّر خطوة اليوم التي تقرّبك منه'], q: 'كيف تحب أن يصفك المقرّبون بعد سنة؟' },
  { k: 'jar', n: 'ابدأ بالأهم قبل المهم', why: 'المهم غير العاجل (صحتك، تعلّمك، علاقاتك) هو ما تُبنى به حياتك، فلا تتركه للصدف.', t: ['اكتب مهمتين مهمتين غير عاجلتين', 'خصّص ٣٠ دقيقة لأولاهما قبل أي شيء آخر', 'اعتذر أو أجّل شيئاً واحداً غير مهم'], q: 'ما المهم غير العاجل الذي أنجزته اليوم؟' },
  { k: 'venn', n: 'فكّر بعقلية الكل رابح', why: 'أفضل الاتفاقات تُرضي الطرفين: لا تربح على حساب أحد، ولا تخسر لترضي أحداً.', t: ['في أي اتفاق اليوم اسأل: ما الحل الذي يناسبنا نحن الاثنين؟', 'قدّم لشخص ما ينفعه دون مقابل', 'افرح بنجاح شخص آخر وقل له ذلك'], q: 'أين وجدتَ حلاً يربح فيه الطرفان؟' },
  { k: 'listen', n: 'افهم أولاً ثم اطلب أن تُفهَم', why: 'الإصغاء الحقيقي يغيّر العلاقات أكثر من أي كلام.', t: ['استمع لشخص ١٠ دقائق دون مقاطعة أو نصيحة', 'أعد صياغة ما قاله: «فهمتُ أنك…»', 'اسأل سؤالاً واحداً لتفهمه أكثر'], q: 'ماذا اكتشفتَ حين أنصتّ؟' },
  { k: 'syn', n: 'التكاتف', why: 'اجتماع المختلفين يصنع ما لا يصنعه كل واحد وحده.', t: ['اعمل اليوم مع شخص مختلف عنك على شيء مشترك', 'اطلب رأي من يخالفك في أمر تعمل عليه', 'سمِّ ميزة عند شخص قريب تكمّل نقصاً فيك'], q: 'ما الذي صنعتَه مع غيرك ولم تكن لتصنعه وحدك؟' },
  { k: 'saw', n: 'اشحذ المنشار', why: 'أنت أهم أداة عندك: جدّد جسمك وعقلك وعلاقاتك وروحك باستمرار.', t: ['جسمي: تحرّك ٢٠ دقيقة أو نم مبكراً', 'عقلي: اقرأ أو تعلّم شيئاً جديداً ١٥ دقيقة', 'علاقاتي وروحي: تواصل مع من تحب، وخصّص وقتاً لما يغذي روحك'], q: 'أي جانب من نفسك أحوج للتجديد هذا الشهر؟' }
];
function sdSt() { return S.sd && S.sd.st ? S.sd : null; }
function sdAvail() { const d = sdSt(); if (!d) return -1; return Math.max(0, Math.min(6, Math.round((new Date(dkey(new Date()) + 'T12:00') - new Date(d.st + 'T12:00')) / 864e5))); }
const sdDone = (i) => !!(S.sd && S.sd.dn && S.sd.dn[i] && S.sd.dn[i].ok);
function sdFocus() { const a = sdAvail(); for (let i = 0; i <= a; i++) if (!sdDone(i)) return i; return -1; }
function sdCover(k) {
  const a = 'var(--mint)', b = 'var(--amber)', c = 'var(--sky)', w = 'var(--coral)', B = {
    step: '<g fill="' + a + '" fill-opacity=".2" stroke="' + a + '" stroke-width="2" stroke-linejoin="round"><path d="M28 98V82h36V98zM64 82V66h36v32H64zM100 66V50h36v48h-36zM136 50V34h36v64h-36z"/></g><circle cx="154" cy="22" r="8" fill="' + b + '"/><path d="M38 70c18-18 40-18 52-34" fill="none" stroke="' + b + '" stroke-width="2.4" stroke-dasharray="3 5" stroke-linecap="round"/>',
    goal: '<path d="M20 98 70 44l24 28 20-20 50 46z" fill="' + a + '" fill-opacity=".18" stroke="' + a + '" stroke-width="2" stroke-linejoin="round"/><path d="M114 52V26" stroke="' + b + '" stroke-width="2.4" stroke-linecap="round"/><path d="M114 26l22 7-22 8z" fill="' + b + '"/><path d="M22 106c30-4 40-14 60-14" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-dasharray="3 5" stroke-linecap="round"/>',
    jar: '<path d="M70 24h60M74 24v10c-8 6-10 14-10 24v34a8 8 0 0 0 8 8h56a8 8 0 0 0 8-8V58c0-10-2-18-10-24V24" fill="' + c + '" fill-opacity=".1" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="88" cy="82" r="11" fill="' + a + '"/><circle cx="114" cy="84" r="9" fill="' + b + '"/><circle cx="100" cy="64" r="10" fill="' + w + '"/><g fill="var(--mut)"><circle cx="78" cy="96" r="1.8"/><circle cx="92" cy="98" r="1.8"/><circle cx="108" cy="97" r="1.8"/><circle cx="122" cy="95" r="1.8"/></g>',
    venn: '<circle cx="82" cy="60" r="30" fill="' + a + '" fill-opacity=".25" stroke="' + a + '" stroke-width="2"/><circle cx="118" cy="60" r="30" fill="' + b + '" fill-opacity=".25" stroke="' + b + '" stroke-width="2"/><path d="m92 60 6 7 11-14" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    listen: '<path d="M100 88s-26-16-26-34a14 14 0 0 1 26-6 14 14 0 0 1 26 6c0 18-26 34-26 34z" fill="' + w + '" fill-opacity=".25" stroke="' + w + '" stroke-width="2.2" stroke-linejoin="round"/><g fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round"><path d="M142 44a22 22 0 0 1 0 32"/><path d="M152 34a36 36 0 0 1 0 52" stroke-opacity=".6"/><path d="M58 44a22 22 0 0 0 0 32"/><path d="M48 34a36 36 0 0 0 0 52" stroke-opacity=".6"/></g>',
    syn: '<circle cx="100" cy="46" r="24" fill="' + a + '" fill-opacity=".22" stroke="' + a + '" stroke-width="2"/><circle cx="84" cy="72" r="24" fill="' + b + '" fill-opacity=".22" stroke="' + b + '" stroke-width="2"/><circle cx="116" cy="72" r="24" fill="' + c + '" fill-opacity=".22" stroke="' + c + '" stroke-width="2"/><circle cx="100" cy="64" r="5" fill="#fff"/>',
    saw: '<path d="M30 70h110l12 6-12 6H30z" fill="' + c + '" fill-opacity=".18" stroke="' + c + '" stroke-width="2" stroke-linejoin="round"/><path d="M36 82l8 10 8-10 8 10 8-10 8 10 8-10 8 10 8-10 8 10 8-10" fill="none" stroke="' + c + '" stroke-width="2" stroke-linejoin="round"/><rect x="146" y="60" width="30" height="16" rx="8" fill="' + b + '"/><circle cx="46" cy="40" r="11" fill="' + b + '"/><path d="M100 36c8 8 8 20 0 28-8-8-8-20 0-28z" fill="' + a + '" fill-opacity=".3" stroke="' + a + '" stroke-width="2"/>'
  }[k];
  return '<svg class="sdcv" viewBox="0 0 200 120" aria-hidden="true">' + B + '</svg>';
}
function sdNodes(cur) { const a = sdAvail(); return '<div class="sdn" role="group" aria-label="أيام التحدي">' + SD7.map((x, i) => '<button class="sdnd' + (sdDone(i) ? ' d' : i === cur ? ' c' : '') + (i > a ? ' l' : '') + '" data-act="sdDay" data-v="' + i + '" aria-label="اليوم ' + (i + 1) + ': ' + esc(x.n) + (sdDone(i) ? ' (تم)' : i > a ? ' (يُفتح غداً)' : '') + '"' + (i > a ? ' aria-disabled="true"' : '') + '>' + (sdDone(i) ? '✓' : i + 1) + '</button>').join('<i class="sdlk' + '"></i>') + '</div>'; }
function sdCard() {
  const d = sdSt(), done = SD7.filter((x, i) => sdDone(i)).length;
  if (d && d.fin) return '';
  if (!d) { if (S.sd && S.sd.hide && now() - S.sd.hide < 3 * 864e5) return '';
    return '<section class="card stack sdc"><div class="sdh"><h3>🌱 تحدي العادات السبع</h3><span class="dim">٧ أيام</span></div><p class="mut">عادة كل يوم لتطوير نفسك: المبادرة، والهدف، والأولويات، والإصغاء، والتجديد… بمهام صغيرة تنجزها في دقائق. مستوحى من كتاب «العادات السبع للناس الأكثر فعالية».</p><div class="row"><button class="btn" data-act="sdStart">ابدأ التحدي</button><button class="btn sec" data-act="sdLater">لاحقاً</button></div></section>'; }
  const f = sdFocus(), x = SD7[f < 0 ? Math.min(6, sdAvail()) : f];
  return '<section class="card stack sdc"><div class="sdh"><h3>🌱 تحدي العادات السبع</h3><span class="dim">' + done + ' من ٧</span></div>' + sdNodes(f)
    + (f < 0 ? '<p class="mut">أتممتَ مهام اليوم، وعادة الغد تُفتح غداً.</p><button class="btn sec" data-act="sdOpen" data-v="' + sdAvail() + '">راجع ما كتبت</button>' : '<div class="sdnow"><b>اليوم ' + (f + 1) + ': ' + esc(x.n) + '</b><span class="dim">' + esc(x.why) + '</span></div><button class="btn" data-act="sdOpen" data-v="' + f + '">افتح مهام اليوم</button>') + '</section>';
}
function scrSd() {
  const i = V.sd, x = SD7[i], dn = (S.sd.dn || {})[i] || { t: [], n: '' }, a = sdAvail();
  return '<div class="scr"><div class="scroll"><div class="stack"><div class="row" style="justify-content:space-between"><h2>🌱 تحدي العادات السبع</h2><button class="btn sm sec" data-act="sdX">إغلاق</button></div>' + sdNodes(i)
    + '<div class="card sdday"><div class="sdcvw">' + sdCover(x.k) + '</div><div class="sdno">العادة ' + (i + 1) + ' من ٧</div><h3>' + esc(x.n) + '</h3><p class="mut">' + esc(x.why) + '</p>'
    + '<div class="sdt">' + x.t.map((t, j) => '<button class="sdtk' + (dn.t[j] ? ' on' : '') + '" data-act="sdTask" data-v="' + j + '" aria-pressed="' + !!dn.t[j] + '"><span class="ck">' + (dn.t[j] ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>').join('') + '</div>'
    + '<div class="field"><label for="sdNote">' + esc(x.q) + ' <span class="dim">(اختياري، يبقى على جوالك)</span></label><textarea class="inp" id="sdNote" rows="3" maxlength="600">' + esc(dn.n || '') + '</textarea></div>'
    + (dn.ok ? '<div class="banner info">' + I('check') + '<span>أتممتَ هذا اليوم. أحسنت!</span></div>' : '<button class="btn full" data-act="sdDone"' + (x.t.every((t, j) => dn.t[j]) ? '' : ' disabled') + '>أتممتُ اليوم ' + (i + 1) + '</button>' + (i > a ? '' : '')) + '</div><p class="dim">مستوحى من أفكار كتاب «العادات السبع للناس الأكثر فعالية» لستيفن كوفي؛ الصياغة والمهام لنا.</p></div></div></div>';
}
function sdAchieve() {
  const id = 'a' + now().toString(36) + 'sd', c = { id, pid: 'sd7', w: 99, title: 'تحدي العادات السبع', lines: ['٧ أيام لتطوير الذات: المبادرة، والهدف، والأولويات، والكل رابح، والإصغاء، والتكاتف، والتجديد'], at: now(), name: String(S.p.name || '').trim(), sex: S.p.sex, dname: S.dname || '', clinic: '', phrase: PHRASES[now() % PHRASES.length] };
  S.ach = (S.ach || []).concat([c]); send({ t: 'ach', id: 'sd7', w: 99, title: c.title }); save(); return c;
}

// ---- 0.78: تحدي الحركة (شريحة في «اليوم»): 4 مستويات × 7 أيام، فيديو مشي واحد كل يوم من قناة Walk at Home، ويُفتح اليوم بعد إتمام السابق، وشهادة عند اليوم السابع
const MVL = [
  { n: 'خطوة', m: 15, mi: 'ميل', v: [['tW9IY48x1bc', 'Walk 15 — 1 Mile Walking Exercise'], ['k_SoCdUlBvM', 'Beginner 1 Mile Walk'], ['njeZ29umqVE', '1 Mile Happy Walk'], ['KCe3ZS7pAC4', '1 Mile In-Home Walk'], ['JKT2U_hJe1g', '1 Mile Express'], ['lweAVLxdblQ', 'Burn Body Fat 1 Mile'], ['u08lo0bESJc', 'Heart Healthy 1 Mile Walk']] },
  { n: 'إيقاع', m: 20, mi: 'ميل ونصف', v: [['wQrV75N2BrI', '20 Minute Brisk Walk'], ['kqaNUjTR70A', 'Walk Off Fat Fast — 20 Minute'], ['m9yI2LGZRE0', '20 Minute Boosted Walk'], ['-SSYX8sIOmM', '20 Minute Walk at Home Exercise'], ['UXS_fFeGAlc', '20 Minute Super Walk'], ['-SSYX8sIOmM', '20 Minute Walk at Home Exercise (إعادة)'], ['kqaNUjTR70A', 'Walk Off Fat Fast — 20 Minute (إعادة)']] },
  { n: 'انطلاق', m: 30, mi: 'ميلان', v: [['l5uilZNoaAU', 'Burn Body Fat 2 Mile — 30 Minute'], ['AEREJOT_Mpc', '30 Minute Walking Exercise — 2 Mile'], ['oqo7iNdRoaw', '30 Minute FAST Walk — 2 Mile'], ['OavMd2j3DvU', '2 Mile Walk Workout'], ['cvEJ5WFk2KE', '30 Minute Boosted Fitness Walk'], ['82Jbd0OdLx4', '30 Minute FAST Walk With Bands'], ['m3v3PN5bvZo', '30 Minute Power Walking Workout']] },
  { n: 'اندفاع', m: 45, mi: 'ثلاثة أميال', v: [['Yr41_8QOTF8', 'Burn Body Fat 3 Mile'], ['wuDp6v_oL34', 'iWalk Strong 3 Mile Walk'], ['KDmqv_XMouA', '5K with a Twist — 3 x 1 Mile'], ['6Z99XgLamg4', '3 Mile Walk & Firm'], ['DYuw4f1c4xs', 'American Heart Association 3 Mile Walk'], ['DYuw4f1c4xs', 'American Heart Association 3 Mile Walk (إعادة)'], ['Yr41_8QOTF8', 'Burn Body Fat 3 Mile (إعادة)']] }
];
const MV_GAIN = ['طاقة ونشاط أعلى خلال يومك', 'لياقة قلب وتنفس تتحسن تدريجياً', 'دعم لحرق الدهون مع نظامك الغذائي', 'عادة حركة تستمر بعد التحدي'];
function mvSt() { return S.mv && S.mv.st ? S.mv : null; }
const mvDone = (i) => !!(S.mv && S.mv.dn && S.mv.dn[i]);
const mvN = () => (S.mv && S.mv.dn ? Object.keys(S.mv.dn).length : 0);
function mvFocus() {            // اليوم المفتوح الآن: التالي بعد آخر يوم أُتمّ في يوم سابق، أو -1 للانتظار حتى الغد / الانتهاء
  const m = mvSt(); if (!m) return -1; const n = mvN(); if (n >= 7) return -1; if (!n) return 0; const last = m.dn[n - 1]; return dkey(new Date(last)) < dkey(new Date()) ? n : -1;
}
function mvStones() { const n = mvN(); return '<div class="mvp" aria-hidden="true">' + Array.from({ length: 7 }, (_, i) => '<i class="' + (i < n ? 'on' : '') + (i === 6 ? ' fin' : '') + '"></i>').join('<b></b>') + '<span class="mvme" style="inset-inline-start:calc(' + (Math.min(n, 6) / 6 * 100) + '% - 13px)">🚶</span></div>'; }
function mvCard() {
  const m = mvSt(), n = mvN(), L = m ? MVL[m.l] : null;
  if (m && m.fin) return '<button class="card mvc stack" data-act="mvOpen"><span class="mvk">أتممتَ التحدي 🏅</span><b class="mvt">تحدي الحركة — المستوى ' + (m.l + 1) + ' «' + L.n + '»</b><span class="dim">شهادتك محفوظة في ملفي. ابدأ مستوى أعلى متى شئت.</span></button>';
  return '<button class="card mvc stack" data-act="mvOpen"><span class="mvk">تحدي ٧ أيام' + (L ? ' • ' + L.m + ' دقيقة يومياً' : '') + '</span><b class="mvt">🚶 تحدي الحركة</b><span class="dim">امشِ في بيتك مع فيديو كل يوم: طاقة أعلى ولياقة تزداد ودعم لحرقك. شهادة في اليوم السابع.</span>' + mvStones()
    + '<span class="mvgo">' + (m ? '<span class="pill">' + n + ' من ٧</span>' : '<span class="pill g">🏅 شهادة</span>') + '<span>' + (m ? (mvFocus() >= 0 ? 'فيديو اليوم ‹' : 'يُفتح الغد ‹') : 'التفاصيل والانضمام ‹') + '</span></span></button>';
}
function chalCar() {
  const sd = sdCard(), kh = typeof khCard === 'function' ? khCard() : '', khOn = !!(S.kh && S.kh.on), sl = (khOn && kh ? [kh] : []).concat([mvCard()], sd ? [sd] : [], !khOn && kh ? [kh] : []), i = Math.min(V.chi || 0, sl.length - 1);
  if (sl.length === 1) return '<div class="chcar one">' + sl[0] + '</div>';
  return '<div class="chcar" data-n="' + sl.length + '" role="region" aria-roledescription="شرائح" aria-label="تحدياتي"><div class="chtr" style="transform:translateX(' + (i * 100) + '%)">' + sl.map((x) => '<div class="chsl">' + x + '</div>').join('') + '</div><div class="chdt">' + sl.map((x, k) => '<button class="' + (k === i ? 'on' : '') + '" data-act="chGo" data-v="' + k + '" aria-label="الشريحة ' + (k + 1) + '"></button>').join('') + '</div></div>';
}
function scrMv() {
  const m = mvSt(), sel = V.mvl == null ? (m ? m.l : 2) : V.mvl, L = MVL[sel], n = mvN(), f = mvFocus();
  let h = '<div class="scr"><div class="scroll"><div class="stack"><div class="row" style="justify-content:space-between"><h2>🚶 تحدي الحركة</h2><button class="btn sm sec" data-act="mvX">إغلاق</button></div>';
  h += '<div class="segc mvlv" role="group" aria-label="المستوى">' + MVL.map((l, i) => '<button class="' + (i === sel ? 'on' : '') + '" data-act="mvLv" data-v="' + i + '"' + (m && !m.fin ? ' disabled' : '') + '><b>' + (i + 1) + '</b> ' + l.n + '<small>' + l.m + ' د</small></button>').join('') + '</div>';
  h += '<section class="card stack"><h3>المطلوب منك</h3><ul class="plist"><li>٧ أيام، كل يوم فيديو مشي واحد مدته نحو ' + L.m + ' دقيقة (' + L.mi + ').</li><li>يُفتح كل يوم بعد إتمام السابق في يوم سابق.</li></ul><h3>ما يعود عليك</h3><ul class="plist">' + MV_GAIN.map((x) => '<li>' + x + '</li>').join('') + '</ul>'
    + '<div class="cert mvcert' + (m && m.fin ? '' : ' lock') + '"><span class="o">شهادة إتمام</span><b>' + esc(String(S.p.name || '').trim() || 'اسمك هنا') + '</b><small>تحدي الحركة • المستوى ' + (sel + 1) + ' «' + L.n + '» • ' + L.m * 7 + ' دقيقة في ٧ أيام</small></div>'
    + '<p class="dim">استشر طبيبك قبل البدء إن كان لديك مرض في القلب أو الركبتين أو كنتِ حاملاً. توقف إذا شعرت بألم أو دوار.</p></section>';
  if (!m || m.fin) h += '<button class="btn full" data-act="mvJoin">' + (m && m.fin ? 'ابدأ هذا المستوى من جديد' : 'انضم للتحدي وأضفه لشاشتي الرئيسية') + '</button>';
  else {
    h += '<section class="card stack"><div class="row" style="justify-content:space-between"><h3>أيامك</h3><span class="dim">' + n + ' من ٧</span></div>' + mvStones() + '<div class="mvd">' + L.v.map((v, i) => '<div class="mvdy' + (mvDone(i) ? ' d' : '') + (i === f ? ' c' : '') + '"><b>' + (mvDone(i) ? '✓' : i + 1) + '</b><span>' + esc(v[1]) + '</span></div>').join('') + '</div></section>';
    if (f >= 0) h += '<section class="card stack"><h3>فيديو اليوم ' + (f + 1) + '</h3><p class="dim" dir="ltr" style="text-align:right">' + esc(L.v[f][1]) + '</p>' + wvid({ yt: L.v[f][0] }) + '<button class="btn full" data-act="mvDone">أتممتُ تمرين اليوم ' + (f + 1) + '</button></section>';
    else h += '<div class="banner info">' + I('check') + '<span>أتممتَ اليوم ' + n + '. فيديو الغد يُفتح غداً.</span></div>';
    h += '<button class="btn sec sm" data-act="mvQuit">إيقاف التحدي</button>';
  }
  return h + '<p class="dim">الفيديوهات من قناة Walk at Home على يوتيوب وتُشغَّل عبر مشغّل يوتيوب الرسمي.</p></div></div></div>';
}
function mvAchieve() {
  const m = S.mv, L = MVL[m.l], id = 'a' + now().toString(36) + 'mv', c = { id, pid: 'mv' + m.l, w: 99, title: 'شهادة إتمام تحدي الحركة', lines: ['المستوى ' + (m.l + 1) + ' «' + L.n + '» • ٧ أيام • ' + L.m * 7 + ' دقيقة مشي'], at: now(), name: String(S.p.name || '').trim(), sex: S.p.sex, dname: S.dname || '', clinic: '', phrase: PHRASES[now() % PHRASES.length] };
  S.ach = (S.ach || []).concat([c]); send({ t: 'ach', id: 'mv' + m.l, w: 99, title: c.title }); save(); return c;
}
setInterval(() => {
  const el = document.querySelector('.chcar[data-n]'); if (!el || V.chp || sheet || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) || document.hidden) return;
  const n = +el.dataset.n; V.chi = ((V.chi || 0) + 1) % n; el.querySelector('.chtr').style.transform = 'translateX(' + V.chi * 100 + '%)'; el.querySelectorAll('.chdt button').forEach((b, k) => b.classList.toggle('on', k === V.chi));
}, 6000);
let chX = null;
document.addEventListener('touchstart', (e) => { const el = e.target.closest && e.target.closest('.chcar[data-n]'); chX = el ? e.touches[0].clientX : null; if (el) V.chp = 1; }, { passive: true });
document.addEventListener('touchend', (e) => { if (chX == null) return; const el = document.querySelector('.chcar[data-n]'), dx = e.changedTouches[0].clientX - chX; chX = null; setTimeout(() => { V.chp = 0; }, 4000); if (!el || Math.abs(dx) < 45) return; const n = +el.dataset.n; V.chi = ((V.chi || 0) + (dx > 0 ? 1 : n - 1)) % n; el.querySelector('.chtr').style.transform = 'translateX(' + V.chi * 100 + '%)'; el.querySelectorAll('.chdt button').forEach((b, k) => b.classList.toggle('on', k === V.chi)); }, { passive: true });
// ---- 0.97: «طبق الوجبة»: فوق الوجبة التي عليها الدور فقط، وقطاع لكل صنف يمتلئ حين يُعلَّم. لا أرقام جديدة: نفس أصناف الخطة فقط
const PL_C = ['var(--mint)', 'var(--amber)', 'var(--sky)', 'var(--coral)', '#c9a7ff', '#7fd8e8', '#f3a6d0', '#b8e07a'];
function plateSvg(P, key, label) {
  const N = P.length || 1, R = 45, gap = N > 1 ? 2.2 : 0, pt = (a, r) => { const t = (a - 90) * Math.PI / 180; return (60 + r * Math.cos(t)).toFixed(2) + ' ' + (60 + r * Math.sin(t)).toFixed(2); };
  const wedge = (i) => { if (N === 1) return 'M60 15a45 45 0 1 0 .01 0Z'; const a = i * 360 / N + gap, b = (i + 1) * 360 / N - gap; return 'M60 60L' + pt(a, R) + 'A' + R + ' ' + R + ' 0 ' + (b - a > 180 ? 1 : 0) + ' 1 ' + pt(b, R) + 'Z'; };
  V.pl = V.pl || {}; const t = now(), all = P.length && P.every((x) => x.f === 1);
  const ws = P.map((x, i) => {
    const k = key + '_' + i, sc = +Math.sqrt(x.f).toFixed(3), e = V.pl[k]; let an = '';
    if (!e || e.v !== sc) { V.pl[k] = { v: sc, from: e ? e.v : 0, t }; if (!RM && e && sc !== e.v) an = ';--s0:' + e.v + ';animation:plgrow .6s cubic-bezier(.3,1.35,.5,1) both'; }
    else if (!RM && e.from !== sc && t - e.t < 600) an = ';--s0:' + e.from + ';animation:plgrow .6s cubic-bezier(.3,1.35,.5,1) -' + (t - e.t) + 'ms both';
    const w = wedge(i);
    return '<path class="plb' + (x.skip ? ' skip' : '') + '" d="' + w + '"/><path class="plf' + (x.f === 1 ? ' full' : '') + '" data-i="' + i + '" d="' + w + '" style="fill:' + PL_C[i % PL_C.length] + ';--s:' + sc + an + '"/>';
  }).join('');
  return '<svg class="plsvg' + (all ? ' all' : '') + '" viewBox="0 0 120 120" role="img" aria-label="' + esc(label) + '"><circle class="plrim" cx="60" cy="60" r="57"/><circle class="plwell" cx="60" cy="60" r="49"/>' + ws + '<circle class="plhub" cx="60" cy="60" r="5"/></svg>';
}
function mealPlate(d, si) {                         // طبق الوجبة الحالية: قطاع لكل صنف، و«لم آكلها» ترسمه منقّطاً
  const s = dayPlan(d).slots[si], L = dl(d), sk = !!L.skip[si], P = s.lines.map((l, li) => ({ f: L.ck[si + '_' + li] ? 1 : 0, skip: sk })), done = P.filter((x) => x.f).length, n = P.length, all = n && done === n;
  return '<section class="card plc' + (all ? ' all' : '') + '" data-si="' + si + '"><div class="plrow">' + plateSvg(P, dateFor(d) + '_' + si, 'طبق ' + s.name + ': ' + done + ' من ' + n + ' أصناف') + '<div class="plt"><small class="dim">طبق ' + esc(s.name) + '</small><div class="num">' + done + '<span class="pln"> / ' + n + '</span></div>'
    + '<div class="dim"' + (all ? ' style="color:var(--mint)"' : '') + '>' + (all ? 'طبقك اكتمل، أحسنت!' : sk ? 'علّمتها «لم آكلها»' : done ? 'استمر، كل صنف يملأ جزءاً من طبقك.' : 'علّم كل صنف تأكله فيمتلئ طبقك.') + '</div></div></div></section>';
}
// ---- 0.97: ماء ما قبل الوجبة: كوبان قبل كل وجبة رئيسية بربع ساعة (من هدف الماء اليومي نفسه)، والباقي موزّع بين الوجبات
const MAINM = /فطور|إفطار|افطار|غداء|غذاء|عشاء/;
function mainMeals(d) { const sl = dayPlan(d).slots, m = sl.map((s, si) => si).filter((si) => MAINM.test(sl[si].name || '') && hm2m(sl[si].time) != null); return m.length ? m : sl.map((s, si) => si).filter((si) => !/سناك|تصبيرة|خفيفة/.test(sl[si].name || '') && hm2m(sl[si].time) != null); }
function waterPlan(d) {                             // [{m, n, si?}] مرتّبة: كوبان قبل كل وجبة رئيسية بربع ساعة، وما تبقى من الهدف على فترات بين الوجبات
  if (!S.plan) return []; const g = hWaterGoal(), sl = dayPlan(d).slots, mm = mainMeals(d).filter(() => g >= 4), pre = [];
  mm.forEach((si) => { if ((pre.length + 1) * 2 <= g) pre.push({ m: Math.max(0, hm2m(sl[si].time) - 15), n: 2, si }); });
  let left = g - pre.length * 2; const ts = pre.map((x) => x.m + 15).sort((a, b) => a - b), gaps = [];
  for (let i = 0; i < ts.length; i++) { const a = ts[i] + 90, b = i + 1 < ts.length ? ts[i + 1] - 45 : Math.min(ts[i] + 240, 22 * 60); if (b >= a) gaps.push([a, b]); }
  if (!gaps.length) gaps.push([10 * 60, 20 * 60]);
  const slots = []; gaps.forEach(([a, b]) => { const k = Math.max(1, Math.round((b - a) / 120) + 1); for (let j = 0; j < k; j++) slots.push(Math.round((a + (b - a) * (k === 1 ? .5 : j / (k - 1))) / 15) * 15); });
  const out = pre.slice(), cnt = slots.map(() => 0); for (let i = 0; left > 0; i = (i + 1) % slots.length, left--) cnt[i]++;
  slots.forEach((m, i) => { if (cnt[i]) out.push({ m, n: cnt[i] }); });
  return out.sort((a, b) => a.m - b.m);
}
function preWater(d, si) {                          // شريط «كوبان قبل الوجبة» فوق الوجبة الرئيسية (اليوم فقط)
  if (d !== TODAY) return ''; const x = waterPlan(d).find((y) => y.si === si); if (!x) return ''; const L = dl(d), on = !!(L.wp || {})[si];
  return '<div class="wpre' + (on ? ' on' : '') + '"><span class="wpi">' + I('glass') + I('glass') + '</span><span class="wpt"><b>' + (on ? 'شربت كوبَي ما قبل الوجبة' : 'كوبان ماء قبلها بربع ساعة') + '</b><span class="dim">' + (on ? 'سُجّلا في ماء اليوم' : 'الساعة ' + hm12(m2hm(x.m)) + ' • لتنظيم شهيتك') + '</span></span><button class="btn sm ' + (on ? 'sec' : '') + '" data-act="wpre" data-v="' + si + '" aria-pressed="' + on + '">' + (on ? 'تراجع' : I('check') + ' شربتهما') + '</button></div>';
}
// ---- 0.97: «التزامك اليوم» في الرئيسية: الماء والأكل والحركة، مع تحليل بسيط وجملة تحفيزية (مسودة نصوص بانتظار موافقة المالك)
function moveFrac(k) {
  const L = S.log[k] || {}, H = L.h || {}; let f = Math.max((+H.move || 0) / 30, (+H.walkMin || 0) / 30, (+H.steps || 0) / 8000);
  if (S.work && S.work.days) { const dw = new Date(k + 'T12:00').getDay(), d = S.work.days[dw % S.work.days.length]; if (d && (d.ex || []).length) { const dn = (S.wlog || {})[k] || {}, w = Object.keys(dn).filter((x) => dn[x] && x.indexOf(dw + '_') === 0).length; f = Math.max(f, w / d.ex.length); } }
  return Math.min(1, f);
}
function adhDay(k) {
  const L = S.log[k], g = hWaterGoal(), w = L ? Math.min(1, (L.water || 0) / g) : 0, f = S.plan ? (planPct(k) || 0) / 100 : 0, mv = moveFrac(k);
  return { w, f: Math.min(1, f), m: mv, all: (w + Math.min(1, f) + mv) / 3 };
}
const ADH_MSG = {
  start: ['يومك يبدأ الآن: كوبان ماء قبل فطورك بداية ممتازة.', 'صفحة جديدة اليوم، خطوة صغيرة الآن تصنع الفرق.'],
  low: ['لا بأس، ما زال في اليوم متسع. ابدأ بأسهل خطوة الآن.', 'كل خطوة تُحسب: كوب ماء أو صنف من وجبتك يغيّر يومك.'],
  mid: ['أنت في منتصف الطريق، استمر بنفس الهدوء.', 'تقدم جيد! خطوة أو اثنتان وتصل إلى يوم ممتاز.'],
  high: ['التزام رائع اليوم، جسمك يشكرك.', 'أداء قوي! حافظ عليه حتى نهاية اليوم.'],
  full: ['يوم كامل! هذا هو الالتزام الذي يصنع النتائج.', 'أحسنت، أكملت الماء والأكل والحركة اليوم.']
};
const ADH_TIP = { w: 'أضعف جانب اليوم الماء: اشرب كوبين قبل وجبتك القادمة.', f: 'أضعف جانب اليوم الأكل: علّم ما أكلته من وجبتك الحالية.', m: 'أضعف جانب اليوم الحركة: مشي 10 دقائق بعد الوجبة بداية ممتازة.' };
function adhCard() {
  if (!S.plan) return ''; const k = dkey(new Date(now())), T = adhDay(k), hr = new Date(now()).getHours(), pc = (x) => Math.round(x * 100);
  let wk = 0, wn = 0; for (let i = 1; i <= 7; i++) { const kk = dkey(new Date(now() - i * 864e5)); if (S.log[kk]) { wk += adhDay(kk).all; wn++; } }
  const avg = wn ? wk / wn : null, a = T.all, tier = a >= .999 ? 'full' : a >= .75 ? 'high' : a >= .4 ? 'mid' : hr < 11 && a < .15 ? 'start' : 'low', msgs = ADH_MSG[tier], msg = msgs[new Date(now()).getDate() % msgs.length];
  const weak = tier === 'full' ? null : ['w', 'f', 'm'].reduce((x, y) => T[y] < T[x] ? y : x), C = 2 * Math.PI * 40;
  const bar = (key, ic, nm, v, sub) => '<div class="cmr"><span class="cmi">' + ic + '</span><span class="cmn"><b>' + nm + '</b><span class="dim">' + sub + '</span></span><span class="cmb"><i style="width:' + pc(v) + '%;background:' + ({ w: 'var(--sky)', f: 'var(--mint)', m: 'var(--amber)' }[key]) + '"></i></span><b class="cmp">' + pc(v) + '%</b></div>';
  const [done, n] = itemsOfDay(TODAY), L = dl(TODAY), g = hWaterGoal(), H = L.h || {};
  const mvSub = H.steps ? (+H.steps).toLocaleString('en-US') + ' خطوة' : (+H.move || +H.walkMin) ? (Math.max(+H.move || 0, +H.walkMin || 0)) + ' دقيقة' : 'سجّل مشيك أو تمرينك';
  return '<section class="card cmt"><div class="cmh"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-opacity=".13" stroke-width="10"/><circle cx="50" cy="50" r="40" fill="none" stroke="var(--mint)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - a)) + '"/></svg>'
    + '<div class="cmtt"><small class="dim">التزامك اليوم</small><div class="num">' + pc(a) + '%</div>' + (avg != null ? '<div class="dim">متوسط أسبوعك ' + pc(avg) + '%' + (a > avg + .05 ? ' • اليوم أفضل ' + I('trend') : '') + '</div>' : '') + '</div></div>'
    + '<p class="cmmsg">' + esc(msg) + '</p>'
    + bar('w', I('glass'), 'الماء', T.w, (L.water || 0) + ' من ' + g + ' أكواب') + bar('f', I('utensils'), 'الأكل', T.f, done + ' من ' + n + ' أصناف') + bar('m', I('walk'), 'الحركة', T.m, mvSub)
    + (weak && tier !== 'start' ? '<p class="cmtip">' + I('sparkle') + ' ' + ADH_TIP[weak] + '</p>' : '') + '<button class="btn sm sec cmgo" data-act="adhOpen">' + I('cal') + ' افتح وجبتك الآن</button></section>';
}

// ================= 2.51: الرئيسية الجديدة (مراجعة UX): الأساسيات فقط — «مهمتك الآن» وملخص اليوم والماء وسطر «ينتظرك»،
// وكل الباقي «ويدجت» يختارها العميل من مكتبة مقسمة (ديني، عادات، أكلي ونشاطي، تحديات، تقدّمي، هدوء). البطاقات القديمة كما هي وتُفتح من الويدجت.
function tabToday() {
  const d = TODAY, first = (S.p.name || '').trim().split(/\s+/)[0] || '';
  let out = homeHd(first, d) + missionCard(d);
  if (gateOpen()) out += homeSum(d) + '<section class="card hmw">' + waterRow() + '</section>'; else out += gateCard();
  out += homeWait() + wdgHome();
  return out + syncLine();
}
function homeHd(first, d) {
  const tod = todOf(new Date().getHours());
  return '<div class="hmhd"><button class="av hmav" data-act="sub" data-v="progress" aria-label="أنا: تقدّمي">' + esc(first.charAt(0) || '؟') + '</button><div class="hmt"><div class="dim">' + esc(DATA.dayNames[d] || '') + '</div><h2>' + TOD[tod].g + (first ? '، ' + esc(first) : '') + '</h2></div>'
    + zzMini() + sndBtn() + '<button class="chatbtn hmchat" data-act="chat" aria-label="' + (S.grp && Object.keys(S.grp).length ? 'شات زنها' : 'راسل الأخصائي') + '">' + I('msg') + (zcN() ? '<span class="nb" aria-label="' + zcN() + ' رسائل جديدة">' + zcN() + '</span>' : '') + '</button></div>';
}
function homeSum(d) {
  const [done, n] = itemsOfDay(d), pct = n ? Math.round(done / n * 100) : 0, dp = dayPlan(d), kc = dp.kcal || DATA.kcal, pr = dp.p || DATA.pro, st = dayStreak();
  return '<section class="card hmsum"><div class="hmring" style="--p:' + pct + '" role="img" aria-label="التزام اليوم ' + pct + '% (' + done + ' من ' + n + ' أصناف)"><b>' + pct + '%</b></div><div class="hmk"><div><b>' + kc + '</b><small>سعرة هدفك' + (dp.type ? ' اليوم' : '') + '</small></div><div><b>' + pr + ' جم</b><small>بروتين</small></div>'
    + (st ? '<div class="stk" aria-label="' + st + (st === 1 ? ' يوم متتالٍ' : ' أيام متتالية') + '">' + I('flame') + '<b>' + st + '</b><small>' + (st === 1 ? 'يوم' : 'أيام') + ' متتالية</small></div>' : '') + '</div>'
    + (dp.type ? '<p class="dim hmtype">' + I('dumbbell') + ' ' + esc(dp.type) + ' • كارب ' + dp.c + ' جم • دهون ' + dp.f + ' جم</p>' : '') + '</section>';
}
function homeWait() {                                       // «ينتظرك» في سطر واحد: أهم بند، و«+N» يفتح الباقي
  const L = waitItems(); if (!L.length) return ''; const x = L[0];
  return '<div class="hmwait" aria-label="ينتظرك"><button class="hmwl" data-act="waitOpen" data-v="' + esc(x.k) + '"><span class="wic" aria-hidden="true">' + x.ic + '</span><span>ينتظرك: ' + esc(x.t) + '</span></button>'
    + (L.length > 1 ? '<button class="hmwn" data-act="waitAll" data-v="all" aria-label="كل ما ينتظرك (' + L.length + ')">+' + (L.length - 1) + '</button>' : '') + '</div>';
}
// ---- سجل الويدجت: c القسم، ok متاح لهذا العميل، tile البلاطة في الرئيسية، full ما يفتح في الورقة (البطاقات القديمة نفسها)
const WCAT = [['all', 'الكل'], ['din', 'ديني'], ['hab', 'عادات'], ['nut', 'أكلي ونشاطي'], ['ch', 'تحديات'], ['pr', 'تقدّمي'], ['calm', 'هدوء']], WMAX = 8;

const W = {
  quran: { c: 'din', n: 'إذاعة القرآن الكريم', d: 'بث مباشر بلمسة', ok: () => !DEMO && isMus(), full: radioCard },
  prayer: { c: 'din', n: 'مواقيت الصلاة', d: 'الصلاة الجاية والوقت الباقي', ok: () => isMus(), full: () => prCard() || '<p class="mut">اختر مدينتك من «أنا ← الإعدادات ← التذكيرات» لتظهر المواقيت.</p><button class="btn sec" data-act="tab" data-v="me">افتح الإعدادات</button>',
    s: () => { const P = prNow(); if (!P) return 'اختر مدينتك'; const n = new Date(), cm = n.getHours() * 60 + n.getMinutes(), k = Object.keys(PRN).find((x) => P[x] > cm) || 'fajr'; return PRN[k] + ' ' + hm12(m2hm(P[k])); } },
  adhkar: { c: 'din', n: 'الأذكار', d: 'أذكار الصباح والمساء في وقتها', ok: () => isMus(), act: () => ['adhkar', new Date().getHours() >= 15 ? 'adhkarPm' : 'adhkar'], s: () => new Date().getHours() >= 15 ? 'أذكار المساء' : 'أذكار الصباح' },
  khams: { c: 'din', n: 'تحدي الخمس', d: 'الصلاة في وقتها وختم القرآن', ok: () => typeof khCard === 'function', act: () => [S.kh && S.kh.on ? 'khOpen' : 'khStart', ''], s: () => S.kh && S.kh.on ? 'اليوم ' + Math.min(KH_DAYS, khDayNo(khT())) + ' من ' + KH_DAYS : 'ابدأ التحدي' },
  habits: { c: 'hab', n: 'عاداتي', d: 'عادات اليوم وتعليمها', ok: () => true, act: () => ['hbSheet', ''], s: () => { const ls = hList(); return ls.length ? ls.filter((id) => hOkDay(id)).length + ' من ' + ls.length + ' اليوم' : 'اختر عاداتك'; },
    bar: () => { const ls = hList(); return ls.length ? ls.filter((id) => hOkDay(id)).length / ls.length : 0; } },
  sd: { c: 'hab', n: 'العادات السبع', d: 'عادة لتطوير نفسك كل يوم', ok: () => !!sdCard(), full: sdCard },
  plan: { c: 'nut', n: 'تخطيط اليوم', d: 'أهداف يومك', ok: () => !!S.plan, act: () => ['plOpen', ''], s: () => { const k = dkey(new Date(now())), st = plStat(k); return st && st.n ? st.d + ' من ' + st.n + ' أهداف' : 'اكتب أهداف يومك'; } },
  z9: { c: 'nut', n: 'لحظة صعبة؟', d: 'نفسك في حاجة؟ أو صوّر التلاجة', ok: () => typeof z9Belt === 'function' && !!z9Belt(), full: () => z9Belt() },
  adh: { c: 'nut', n: 'التزام اليوم', d: 'الماء والأكل والحركة', ok: () => !!adhCard(), full: adhCard },
  move: { c: 'ch', n: 'تحدي الحركة', d: '٧ أيام بفيديو', ok: () => true, act: () => ['mvOpen', ''], s: () => { const m = mvSt(); return m ? (m.fin ? 'أتممته 🏅' : mvN() + ' من ٧') : 'التفاصيل والانضمام'; } },
  wheel: { c: 'ch', n: 'رسالة اليوم', d: 'عجلة الرسائل اليومية', ok: () => !!whx(), act: () => ['whOpen', ''], s: () => { const w = whs(); return w.day === dkey(new Date()) && w.cat >= 0 ? 'رسالتك جاهزة' : 'لف العجلة'; } },
  weight: { c: 'pr', n: 'وزني وقياساتي', d: 'تقدّمك ومنحنى الوزن', ok: () => true, act: () => ['tab', 'progress'], s: () => { const w = S.weights && S.weights[S.weights.length - 1]; return w ? w[1] + ' كجم' : 'سجّل أول وزن'; } },
  file: { c: 'pr', n: 'ملفي الصحي', d: 'القياسات والفحوصات والصور', ok: () => true, act: () => ['tab', 'file'], s: () => 'افتح ملفك' },
  sound: { c: 'calm', n: 'خلفية صوتية هادئة', d: 'أصوات بشرية بلا آلات', ok: () => sndAvail(), full: sndCard }
};
const WDEF = () => (isMus() ? ['quran', 'prayer', 'habits', 'move'] : ['habits', 'move', 'plan', 'wheel']).filter((id) => W[id] && W[id].ok());
function wdgList() { return (Array.isArray(S.hw) ? S.hw : WDEF()).filter((id) => W[id] && W[id].ok()).slice(0, WMAX); }
function wdgTog(id) { if (!W[id]) return; const L = wdgList(), i = L.indexOf(id); if (i >= 0) L.splice(i, 1); else { if (L.length >= WMAX) { toast('الحد ' + WMAX + ' ويدجت. شِل واحدة الأول.'); return; } L.push(id); } S.hw = L; }
function wdgMove(id, dir) { const L = wdgList(), i = L.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= L.length) return; L.splice(j, 0, L.splice(i, 1)[0]); S.hw = L; }
const wcName = (c) => (WCAT.find((x) => x[0] === c) || [])[1] || '';
function wdgTile(id) {
  const w = W[id], cat = '<small class="wtc">' + wcName(w.c) + '</small>';
  if (id === 'quran') return '<div class="card wtile wq">' + cat + '<b>إذاعة القرآن</b><span class="dim">' + (RAD.busy ? 'جارٍ الاتصال…' : RAD.on ? 'بث مباشر الآن' : 'بث مباشر') + '</span><button class="radbtn wplay' + (RAD.on ? ' on' : '') + '" data-act="radio" aria-pressed="' + !!RAD.on + '" aria-label="' + (RAD.on ? 'إيقاف إذاعة القرآن الكريم' : 'تشغيل إذاعة القرآن الكريم') + '">' + I(RAD.on ? 'pause' : 'play') + '</button></div>';
  const ac = w.act ? w.act() : ['wdg', id], bar = w.bar ? '<span class="wbar"><i style="width:' + Math.round(w.bar() * 100) + '%"></i></span>' : '';
  return '<button class="card wtile" data-w="' + id + '" data-act="' + ac[0] + '" data-v="' + esc(ac[1]) + '">' + cat + '<b>' + esc(w.n) + '</b><span class="dim">' + esc(w.s ? w.s() : w.d) + '</span>' + bar + '</button>';
}
function wdgHome() {
  const L = wdgList();
  return '<div class="row hmwh"><h2>ويدجتاتي</h2><button class="btn sm sec" data-act="wdgEdit">تعديل</button></div>'
    + (L.length ? '<div class="wgrid">' + L.map(wdgTile).join('') + '</div>' : '<p class="dim">مفيش ويدجت. أضف اللي يهمك بس.</p>')
    + '<button class="wadd" data-act="wdgLib">' + I('plus') + ' أضف ويدجت</button>';
}
function wdgSheet() {
  if (sheet.t === 'wdg') { const w = W[sheet.k]; return w ? [esc(w.n), (w.full ? w.full() : '') || '<p class="dim">لا شيء الآن.</p>'] : ['', '']; }
  const L = wdgList();
  if (sheet.t === 'wdgLib') {
    const c = sheet.c || 'all', ids = Object.keys(W).filter((id) => W[id].ok() && (c === 'all' || W[id].c === c));
    return ['أضف ويدجت للرئيسية', '<p class="dim">اختار اللي يهمك بس، وتقدر تشيله أو ترتّبه في أي وقت. مضاف الآن: ' + L.length + ' من ' + WMAX + '</p>'
      + '<div class="chips wcats" role="tablist" aria-label="أقسام الويدجت">' + WCAT.filter((x) => x[0] === 'all' || Object.keys(W).some((id) => W[id].c === x[0] && W[id].ok())).map((x) => '<button role="tab" class="chip' + (c === x[0] ? ' on' : '') + '" aria-selected="' + (c === x[0]) + '" data-act="wdgCat" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>'
      + '<div class="wlib">' + ids.map((id) => { const on = L.includes(id), w = W[id]; return '<div class="wrowl"><span class="wdot c-' + w.c + '" aria-hidden="true">' + esc(w.n.replace(/^ال/, '').charAt(0)) + '</span><span class="wtx"><b>' + esc(w.n) + '</b><small class="dim">' + wcName(w.c) + ' • ' + esc(w.d) + '</small></span><button class="btn sm ' + (on ? 'won' : 'sec') + '" data-act="wdgTog" data-v="' + id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'شيل ' : 'أضف ') + esc(w.n) + '">' + (on ? 'مضاف ✓' : '+ أضف') + '</button></div>'; }).join('') + '</div>'
      + '<button class="btn full" data-act="close">تم</button>'];
  }
  const fx = (t) => '<div class="wrowl wfix">' + I('lock') + '<span class="wtx"><b>' + t + '</b></span></div>';
  return ['رتّب رئيسيتك', '<p class="dim">استخدم الأسهم لتغيير الترتيب، و⊖ للإزالة. الأساسيات ثابتة.</p><h3 class="wsec">ثابت دائماً</h3>' + fx('مهمتك الآن') + fx('ملخص اليوم والماء')
    + '<h3 class="wsec">ويدجتاتي (' + L.length + ' من ' + WMAX + ')</h3>' + (L.length ? L.map((id, i) => '<div class="wrowl"><button class="wrm" data-act="wdgTog" data-v="' + id + '" aria-label="إزالة ' + esc(W[id].n) + '">' + I('minus') + '</button><span class="wtx"><b>' + esc(W[id].n) + '</b><small class="dim">' + wcName(W[id].c) + '</small></span>'
      + '<button class="wmv" data-act="wdgUp" data-v="' + id + '" aria-label="لفوق: ' + esc(W[id].n) + '"' + (i ? '' : ' disabled') + '>' + I('aup') + '</button><button class="wmv" data-act="wdgDn" data-v="' + id + '" aria-label="لتحت: ' + esc(W[id].n) + '"' + (i < L.length - 1 ? '' : ' disabled') + '>' + I('adn') + '</button></div>').join('') : '<p class="dim">مفيش ويدجت.</p>')
    + '<button class="wadd" data-act="wdgLib">' + I('plus') + ' أضف ويدجت من المكتبة</button>'
    + (!Array.isArray(S.hw) && isMus() ? '<p class="wtip"><b>مقترح لك:</b> حسب ملفك أضفنا إذاعة القرآن ومواقيت الصلاة. تقدر تشيلهم.</p>' : '')
    + '<button class="btn sec full" data-act="wdgReset">ارجع للترتيب الافتراضي</button><button class="btn full" data-act="close">تم</button>'];
}
function syncLine() { if (V.online && !S.outbox.length) return ''; return '<p class="sync">' + (!V.online ? '◷ ستُرسل عند عودة الإنترنت' + (S.outbox.length ? ' (' + S.outbox.length + ')' : '') : S.outbox.length ? 'بانتظار الإنترنت لإرسال ' + S.outbox.length + ' تحديث إلى أخصائيك' : 'متابعتك تصل أخصائيك تلقائياً') + ' • الخطة الإصدار ' + S.pv + '</p>'; }
// ---- 0.60: «اليوم» الجديد خلف المفتاح S.ui.today2 (افتراضي للحساب الجديد والزائر؛ العميل الحالي يرى بطاقة «جرّب»)، و«أنا»، وزر «سجّل يومك» الثابت
const T2 = () => false;                                      // 0.85: «اليوم» الجديد من زنها هو الأساس الآن (الرئيسية)
function t2Offer() { const u = S.ui; return !u || (!u.today2 && !u.t2Off && !!u.t2Later && now() - u.t2Later >= 7 * 864e5); }
function t2Card() {
  return '<section class="card stack t2c"><h3>✨ جرّب الشكل الجديد لـ«اليوم»</h3><p class="dim">وجبتك التالية أولاً، والماء بلمسة، و«سجّل يومك» في متناول يدك. تستطيع الرجوع إلى الشكل الحالي من «الإعدادات».</p>'
    + '<div class="row"><button class="btn sm" data-act="t2Try">جرّب</button><button class="btn sm sec" data-act="t2Later">لاحقاً</button></div></section>';
}
function helloHd(d) {                                   // الرأس في الشكلين: التحية، ثم المحادثة بشارة غير المقروء، ثم زر «أنا»
  const first = (S.p.name || '').trim().split(/\s+/)[0] || '';
  return '<div class="hello"><div style="flex:1;min-width:0"><div class="dim">' + esc(DATA.dayNames[d] || '') + '</div><h2>أهلاً ' + esc(first) + '</h2></div>' + zzMini() + chatBtn()
    + '<button class="av sm mebtn" data-act="tab" data-v="me" aria-label="أنا — الإعدادات">' + esc(first.charAt(0) || '؟') + '</button></div>';
}
function waterRow() {                                   // 0.60 أ8: مدخل الماء الوحيد في «اليوم» (نفس الحقل اليومي L.water)
  const g = hWaterGoal(), w = dl(TODAY).water || 0;
  return '<div class="wrow" id="wrow"><div class="row wrh"><span class="wrt"><b>💧 الماء</b><span class="dim">' + w + ' من ' + g + ' أكواب • ' + (w * CUP).toFixed(2).replace(/\.?0+$/, '') + ' من ' + (g * CUP).toFixed(1) + ' لتر</span></span>'
    + '<button class="btn sm sec wplus" data-act="wAdd" data-v="1">' + I('plus') + ' كوب</button></div>'
    + '<div class="cups">' + Array.from({ length: g }, (_, i) => '<button class="' + (i < w ? 'f' : '') + '" data-act="water" data-v="' + (i + 1) + '" aria-label="' + (i + 1) + ' أكواب"></button>').join('') + '</div></div>';
}
function logBar() {                                     // ثانوي قبل 18:00 وقبل 50% من الأصناف، وأساسي بعد أيهما (القرار 4)، و«✓ أُرسل اليوم — عدّل» بعد الإرسال
  if (!S.plan) return ''; const L = dl(TODAY), [done, n] = itemsOfDay(TODAY), pct = n ? done / n * 100 : 0, hr = new Date(now()).getHours(), prim = !L.sub && (hr >= 18 || pct >= 50);
  return '<div class="logbar"><button class="btn full' + (prim ? ' prim' : ' sec') + '" data-act="logOpen">' + (L.sub ? I('check') + ' أُرسل اليوم — عدّل' : I('send') + ' سجّل يومك') + '</button></div>';
}
function nextMeal(d) {                                  // الوجبة التي يقع وقتها الآن أو التي تليها، وغير المكتملة أولاً
  const sl = dayPlan(d).slots, L = dl(d), t = new Date(now()), cm = t.getHours() * 60 + t.getMinutes(), fin = (si) => !!L.skip[si] || sl[si].lines.every((l, li) => L.ck[si + '_' + li]);
  let cur = -1; sl.forEach((s, si) => { const m = hm2m(s.time); if (m != null && m <= cm) cur = si; });
  for (let si = Math.max(0, cur); si < sl.length; si++) if (!fin(si)) return si;
  for (let si = 0; si < sl.length; si++) if (!fin(si)) return si;
  return Math.max(0, cur);
}
// 0.60: «زنها» صار «زنها» — لمن ثبّت التطبيق قبل الاسم الجديد. أندرويد يحدّث الأيقونة والاسم تلقائياً من البيان؛
// آيفون يثبّت الأيقونة والاسم وقت الإضافة، والأيقونة الجديدة لها تخزين منفصل، فننقل الحساب برمز النقل الموجود.
function renameCard() {
  if (!S || S.zRen || !standalone) return '';
  const ios = isIOS, xfer = !!S.cid;
  return '<section class="card stack zren"><div class="row" style="gap:12px;align-items:center"><span class="zrmk" aria-hidden="true">' + (window.HX_LOGO ? '<img alt="" src="/icon-192.png?v=z1" width="44" height="44" style="border-radius:12px">' : '') + '</span><div style="flex:1"><h3>«زنها» صار «زِنها»</h3><p class="dim">اسم وشكل جديدان، وخطتك وبياناتك كما هي.</p></div></div>'
    + (ios ? '<p class="mut">آيفون لا يغيّر أيقونة التطبيق المثبّت. الأيقونة القديمة تعمل كما هي، ولتحصل على الأيقونة الجديدة:</p><ol class="steps">' + (xfer ? '<li>أنشئ رمز النقل وانسخه</li>' : '') + '<li>افتح ' + esc(location.host) + ' في Safari، ثم المشاركة ← «إضافة إلى الشاشة الرئيسية»</li><li>افتح «زنها» من الأيقونة الجديدة' + (xfer ? ' واختر «لديّ حساب في متصفح أو جوال آخر» وألصق الرمز' : '') + '</li><li>بعد أن تجد خطتك، احذف الأيقونة القديمة</li></ol>'
      + '<div class="row" style="gap:8px;flex-wrap:wrap">' + (xfer ? '<button class="btn sm" data-act="xferNew">' + I('phone') + ' أنشئ رمز النقل</button>' : '') + '<button class="btn sm sec" data-act="zRenOk">أبقيت القديمة</button></div>'
      : '<p class="mut">تتحدث الأيقونة والاسم على جوالك تلقائياً خلال يوم أو يومين. إن لم يتغيرا: من قائمة Chrome ⋮ اختر «تثبيت التطبيق» من جديد، وتبقى بياناتك.</p><button class="btn sm sec" data-act="zRenOk">حسناً</button>')
    + '</section>';
}
function tabToday2() {
  const d = TODAY, [done, n] = itemsOfDay(d), pct = n ? Math.round(done / n * 100) : 0, C = 2 * Math.PI * 40, dp = dayPlan(d), kc = dp.kcal || DATA.kcal, pr = dp.p || DATA.pro;
  let out = renameCard() + helloHd(d);
  out += '<section class="card t2ring"><div class="row"><svg viewBox="0 0 100 100" role="img" aria-label="التزام اليوم ' + pct + '%"><circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="12"/><circle cx="50" cy="50" r="40" fill="none" stroke="#6fe3a9" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - pct / 100)) + '"/></svg>'
    + '<div class="t2k"><b class="num">' + pct + '%</b><span class="dim">' + done + ' من ' + n + ' أصناف</span></div><div class="t2m"><b>' + kc + '</b><span class="dim">سعرة' + (dp.type ? ' اليوم' : '') + '</span></div><div class="t2m"><b>' + pr + ' جم</b><span class="dim">بروتين</span></div></div>'
    + (dp.type ? '<p class="dim">' + I('dumbbell') + ' ' + esc(dp.type) + ' • كارب ' + dp.c + ' جم • دهون ' + dp.f + ' جم</p>' : '') + waterRow() + '</section>';
  if (gateOpen()) {
    const sl = dp.slots, nx = nextMeal(d), L = dl(d);
    out += '<h2 class="mealsh">وجبتك التالية</h2>' + mealCard(d, nx, sl[nx], 't2');
    const rows = sl.map((s, si) => { if (si === nx) return ''; if (V.openMeal === si) return mealCard(d, si, s, 't2');
      const all = s.lines.every((l, li) => L.ck[si + '_' + li]), sk = L.skip[si];
      return '<button class="t2row' + (all ? ' done' : '') + '" data-act="mealOpen" data-v="' + si + '"><span class="tm">' + esc(hm12(s.time)) + '</span><b>' + esc(s.name) + '</b><span class="t2st">' + (all ? I('check') + ' تمّت' : sk ? 'لم آكلها' : '') + '</span>' + I('back') + '</button>'; }).join('');
    if (rows) out += '<h2 class="mealsh">وجباتك اليوم</h2><div class="t2list">' + rows + '</div>';
  } else out += gateCard();
  out += waitStrip();
  const ls = hList(), okN = ls.filter((id) => hOkDay(id)).length;
  out += '<button class="card t2hb" data-act="hbSheet"><span class="hbi" aria-hidden="true">🌱</span><span class="t2hbt"><b>عاداتي</b><span class="dim">' + (ls.length ? okN + ' من ' + ls.length + ' عادات اليوم' : 'اختر عادات تتابعها') + '</span></span>' + I('back') + '</button>';
  return out + syncLine();
}
// «ينتظرك»: كل البطاقات المؤقتة في شريط واحد؛ تظهر اثنتان بالأولوية ثم «+N». البطاقات ومنطق إظهارها كما هي، يتغير الحاوي فقط
function waitItems() {
  const L = [], add = (k, html, ic, t, act, v, lbl) => { if (html) L.push({ k, html, ic, t, act, v: v || '', lbl }); };
  const fw = S.fw === 'pending', inst = !fw && !(installState() === 'done' || installState() === 'desktop') ? installCard('today') : '', notif = !fw && (installState() === 'done' || installState() === 'desktop') ? notifCard(true) : '';
  const ap = apNext(), tdy = dkey(new Date()), tmr = dkey(new Date(now() + 864e5)), wk = wkCard(), bd = bdCard();
  { const sz = subSt(); add('sub', subCard(true), sz ? sz.ic : '', sz ? sz.t : '', 'chat', '', 'راسل أخصائيك'); }      // 2.79 أولوية: الاشتراك قرّب ينتهي/انتهى/متجمّد
  add('zb', typeof zbBan === 'function' ? zbBan() : '', '🧍', 'وصلك «زنها بودي» من أخصائيك', 'zbOpen', '', 'شوفه');
  add('zren', renameCard(), '✨', '«زنها» صار «زِنها»', 'waitOpen', 'zren', 'التفاصيل');
  add('fw', fw ? firstWinCard() : '', '💧', 'ابدأ يومك: اشرب أول كوب ماء', 'firstWin', '', 'شربت');
  add('snd', sndInvite(), '🎵', 'تحب خلفية صوتية هادئة؟', 'waitOpen', 'snd', 'جرّب');
  add('ap', apCard(), '📅', ap ? (ap.d === tdy ? 'موعد متابعتك اليوم' : ap.d === tmr ? 'غداً موعد متابعتك' : 'موعد متابعتك القادم') : '', 'waitOpen', 'ap', 'التفاصيل');
  add('wk', wk, '⚖', /wkGo/.test(wk) ? 'قياس الأسبوع' : 'غداً موعد قياسك الأسبوعي', /wkGo/.test(wk) ? 'wkGo' : 'waitOpen', 'wk', /wkGo/.test(wk) ? 'سجّل' : 'التفاصيل');
  add('pf', pfCard(), '📋', 'أكمل ملفك (دقيقتان)', 'pfGo', '', 'ابدأ');
  add('pan', panCard(), '🛒', S.pantry && S.pantry.at ? 'حدّث قائمة المتوفر' : 'ما المتوفر عندك من الأكل؟', 'panGo', '', 'ابدأ');
  add('chal', chalCard(), '🏆', 'تحدي الأسبوع من أخصائيك', 'waitOpen', 'chal', 'افتح');
  const kz = kzNew(); add('kz', kz ? kzCard() : '', kz && kz.k === 'cert' ? '📜' : '🌟', kz ? (kz.k === 'cert' ? 'شهادة تقدير من أخصائيك' : 'كارت إنجاز من أخصائيك') : '', 'kzOpen', kz ? kz.id : '', 'افتح');
  add('bd', bd, '📸', /صورة البداية/.test(bd) ? 'صورة البداية' : 'صورة التقدم', 'bdGo', '', 'التقط');
  add('inst', inst, '📲', 'ثبّت «زنها» على جوالك', 'tab', 'me', 'كيف؟');
  add('notif', notif, '🔔', 'فعّل الإشعارات', 'notif', '', 'تفعيل');
  return L;
}
function waitStrip() {
  const L = waitItems(); if (!L.length) return '';
  return '<section class="card waitc" aria-label="ينتظرك"><h3>ينتظرك</h3>' + L.slice(0, 2).map((x) => '<div class="wline" data-w="' + x.k + '"><span class="wic" aria-hidden="true">' + x.ic + '</span><b>' + esc(x.t) + '</b><button class="btn sm sec" data-act="' + x.act + '" data-v="' + esc(x.v) + '">' + x.lbl + '</button></div>').join('')
    + (L.length > 2 ? '<button class="btn sm sec full wmore" data-act="waitAll" aria-label="' + (L.length - 2) + ' بطاقات أخرى">+' + (L.length - 2) + ' أخرى</button>' : '') + '</section>';
}
// ---- «أنا» (S.tab = 'me'): الإعدادات انتقلت من «تقدّمي» بنفس الدوال ونفس data-act
function fsCard() {
  const cur = (S.ui && S.ui.fs) || 1;
  return '<section class="card stack"><h3>حجم الخط</h3><div class="segc fsseg" role="radiogroup" aria-label="حجم الخط">' + [[1, 'عادي', 16], [1.15, 'كبير', 20], [1.3, 'أكبر', 24]].map((x) => '<button role="radio" aria-checked="' + (cur === x[0]) + '" class="' + (cur === x[0] ? 'on' : '') + '" data-act="fsSet" data-v="' + x[0] + '"><span style="font-size:' + x[2] + 'px;line-height:1">أ</span><small>' + x[1] + '</small></button>').join('') + '</div>'
    + '<p class="fsprev">هكذا يظهر النص في «زنها». يُحفظ على هذا الجوال.</p></section>';
}
function healthCard() {
  return '<section class="card stack"><h3>صحتي</h3><p class="mut">' + (S.p.cond.concat(S.p.allg).map(esc).join('، ') || 'لا حالات ولا حساسية') + '</p><button class="btn sm sec" data-act="healthReq">طلب تعديل الحالة الصحية</button><p class="dim">تغيير الحالة الصحية أو الحساسية يحتاج اعتماد أخصائيك قبل أن يغيّر خطتك.</p>'
    + (S.pending.length ? '<div class="banner warn">' + I('clock') + '<span>بانتظار الأخصائي: ' + S.pending.map(esc).join('، ') + '</span></div>' : '') + '</section>';
}
function tabMe() {
  return '<div class="row mehd"><h2>الإعدادات</h2></div>'
    + '<h3 class="mesec">العرض</h3>' + themeCard() + zzCard() + fsCard()
    + '<h3 class="mesec">التذكيرات</h3>' + remCard() + whCard()
    + '<h3 class="mesec">الإشعارات والتثبيت</h3><section class="card stack">' + notifCard(false) + installCard('acct') + '</section>'
    + '<h3 class="mesec">المساعدة</h3><section class="card stack"><h3>جولة تعريفية</h3><p class="dim">شرح سريع لأجزاء التطبيق.</p><button class="btn sec" data-act="tourGo">' + I('compass') + ' أعد الجولة</button></section>'
    + '<h3 class="mesec">الحساب</h3><section class="card stack"><p class="dim">ملفك لدى ' + esc(S.dname) + (S.code ? ' • رقم ' + esc(S.code) : '') + '. بياناتك محفوظة مشفّرة على هذا الجوال فقط.</p><div class="row"><button class="btn sm sec" data-act="lock">' + I('lock') + ' قفل التطبيق</button><button class="btn sm sec" data-act="xferNew">' + I('phone') + ' نقل حسابي</button></div></section>'
    + '<section class="medanger"><button class="btn sec full danger" data-act="wipe">حذف بياناتي من هذا الجوال</button><p class="dim">يمسح «زنها» وبياناتك من هذا الجوال فقط، ويطلب كتابة كلمة «احذف» للتأكيد.</p></section>';
}
function wipeSheet() {
  const g = guestLocal();
  return '<p class="mut">' + (g ? 'سيُحذف تقدّمك في التحدي من هذا الجوال، ولا يمكن التراجع.' : 'سيُحذف كل ما في «زنها» من هذا الجوال، ولا يمكن التراجع، وستحتاج رابطاً جديداً من أخصائيك.') + '</p>'
    + '<div class="field"><label for="wipeIn">للتأكيد اكتب كلمة «احذف»</label><input class="inp" id="wipeIn" autocomplete="off" placeholder="احذف"></div>'
    + '<button class="btn sec full danger" data-act="wipeOk">احذف نهائياً</button><button class="btn sec full" data-act="close">رجوع</button>';
}
// زائر التحدي بلا أخصائي: S.guest، أو (قبل فتح الرمز) حساب محفوظ بلا اسم أخصائي
function guestLocal() { if (S && !S.__tmp) return !!S.guest; try { const r = JSON.parse(localStorage.getItem(KEY)) || {}; return !r.dn; } catch (e) { return false; } }
function mealCard(d, si, s, live) {
  const L = dl(d), all = s.lines.every((l, li) => L.ck[si + '_' + li]), skip = L.skip[si];
  const items = s.lines.map((l, li) => {
    const k = si + '_' + li, on = !!L.ck[k], sw = L.sw[k];
    const txt = sw ? sw : lineT(l), tag = l[4] ? '<span class="tag auto">استُبدل تلقائياً: ' + esc(l[4]) + '</span>' : sw ? '<span class="tag">بدّلتَه بنفسك</span>' : '';
    if (!live) return '<li><span>' + esc(txt) + (tag ? '<br>' + tag : '') + '</span></li>';
    return '<div class="it' + (on ? ' on' : '') + '"><button class="ck" data-act="ck" data-v="' + k + '" aria-pressed="' + on + '" aria-label="' + (on ? 'إلغاء' : 'أكلت') + ' ' + esc(txt) + '">' + I('check') + '</button><button class="tx" data-act="ck" data-v="' + k + '" style="text-align:right">' + esc(txt) + (tag ? '<br>' + tag : '') + '</button>' + ((l[3] || []).length && !(dayPlan(d) || {}).free ? '<button class="sw" data-act="swap" data-v="' + k + '" aria-label="بدّل">' + I('swap') + '</button>' : '') + '</div>';
  }).join('');
  const meal = s.meal ? '<div class="dim">' + esc(s.meal) + '</div>' : '', rec = s.meal && S.pm && S.pm.recipes && S.pm.recipes[s.meal];
  const rbtn = rec ? '<button class="btn sm sec" data-act="rcp" data-v="' + d + '_' + si + '">' + I('book') + ' الوصفة</button>' : '';
  if (live === 't2') {
    const more = V.mealMore === si, fold = V.openMeal === si ? '<button class="btn sm sec" data-act="mealOpen" data-v="' + si + '">طيّ</button>' : '';
    return '<section class="card meal t2meal' + (all ? ' done' : '') + (skip ? ' skip' : '') + '" id="meal' + si + '"><div class="mt"><span class="tm">' + esc(hm12(s.time)) + '</span><div style="flex:1;min-width:0"><h3>' + esc(s.name) + '</h3>' + meal + '</div>' + (s.kcal ? '<span class="pc">' + s.kcal + ' سعرة</span>' : '') + fold + '</div><div class="items">' + items + '</div>'
      + (L.note[si] ? '<div class="note">' + I('edit') + ' ' + esc(L.note[si]) + '</div>' : '') + phStrip(si)
      + '<div class="macts t2acts"><button class="btn sm sec" data-act="whole" data-v="' + si + '">' + I('check') + (all ? ' تمّت' : ' أكلتها كاملة') + '</button><button class="btn sm sec" data-act="skip" data-v="' + si + '">' + (skip ? 'تراجع' : 'لم آكلها') + '</button><button class="btn sm sec" data-act="mealMore" data-v="' + si + '" aria-expanded="' + more + '">⋯ المزيد</button></div>'
      + (more ? '<div class="macts t2more"><button class="btn sm sec" data-act="note" data-v="' + si + '">' + I('edit') + ' أضفت / ملاحظة</button><button class="btn sm sec" data-act="ask" data-v="' + si + '">' + I('msg') + ' اسأل عنها</button><button class="btn sm sec" data-act="photo" data-v="' + si + '">' + I('camera') + ' صوّر وجبتك</button>' + rbtn + '</div>' : '') + '</section>';
  }
  if (!live) return '<section class="card"><div class="row" style="justify-content:space-between"><h3>' + esc(s.name) + '</h3><span class="dim">' + esc(hm12(s.time)) + (s.kcal ? ' • ' + s.kcal + ' سعرة' : '') + '</span></div>' + meal + '<ul class="plist" style="margin-top:8px">' + items + '</ul>' + (rbtn ? '<div class="macts">' + rbtn + '</div>' : '') + '</section>';
  return '<section class="card meal' + (all ? ' done' : '') + (skip ? ' skip' : '') + '"><div class="mt"><span class="tm">' + esc(hm12(s.time)) + '</span><div style="flex:1;min-width:0"><h3>' + mealIc(s.name) + esc(s.name) + '</h3>' + meal + '</div>' + (s.kcal ? '<span class="pc">' + s.kcal + ' سعرة</span>' : '') + '</div><div class="items">' + items + '</div>'
    + (L.note[si] ? '<div class="note">' + I('edit') + ' ' + esc(L.note[si]) + '</div>' : '') + phStrip(si)
    + '<div class="macts"><button class="btn sm sec" data-act="whole" data-v="' + si + '">' + I('check') + (all ? ' تمّت' : ' أكلتها كاملة') + '</button><button class="btn sm sec" data-act="note" data-v="' + si + '">' + I('edit') + ' أضفت / ملاحظة</button><button class="btn sm sec" data-act="skip" data-v="' + si + '">' + (skip ? 'تراجع' : 'لم آكلها') + '</button><button class="btn sm sec" data-act="ask" data-v="' + si + '">' + I('msg') + ' اسأل عنها</button><button class="btn sm sec" data-act="photo" data-v="' + si + '">' + I('camera') + ' صوّر وجبتك</button>' + rbtn + '</div></section>';
}

// ================= 0.66: «تمريني» (برنامج التمرين بالأيام والأوقات، وفيديو لكل تمرين بلمسة) و«قائمة التسوق» (مع تعليم ما اشتريت)
const WDN = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const sl = (x, n) => String(x == null ? '' : x).slice(0, n);
function ytId(u) { const m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})(?:[?&#].*)?$/.exec(String(u || '')); return m ? m[1] : ''; }
function cleanVid(v) {                                    // رابط يوتيوب يُضمَّن، وفيديو مرفوع على المحطة يُشغَّل، وغيرهما يُفتح برابط خارجي
  if (!v) return null; if (typeof v === 'string') { const y = ytId(v); return y ? { yt: y } : /^https:\/\//.test(v) ? { url: sl(v, 400) } : null; }
  if (v.yt && /^[\w-]{11}$/.test(v.yt)) return v.x ? { yt: v.yt, x: 1 } : { yt: v.yt }; if (v.m && /^[\w-]{10,40}$/.test(v.m)) return { m: v.m }; if (v.url) { const y = ytId(v.url); return y ? { yt: y } : /^https:\/\//.test(v.url) ? { url: sl(v.url, 400) } : null; } return null;
}
function cleanWork(w) {
  if (!w || !Array.isArray(w.days)) return null; const days = w.days.slice(0, 7).map((d) => ({ d: +d.d >= 0 && +d.d <= 6 ? +d.d : 0, kind: d.kind === 'rest' ? 'rest' : 'train', name: sl(d.name, 60), time: sl(d.time, 80), note: sl(d.note, 200), ex: (Array.isArray(d.ex) ? d.ex : []).slice(0, 20).map((e) => ({ n: sl(e.n, 80), en: sl(e.en, 60), sr: sl(e.sr, 30), rest: sl(e.rest, 20), cues: (Array.isArray(e.cues) ? e.cues : []).slice(0, 6).map((c) => sl(c, 160)), v: cleanVid(e.v) })) }));
  return { title: sl(w.title, 100), intro: sl(w.intro, 400), warm: { t: sl((w.warm || {}).t, 60), steps: ((w.warm || {}).steps || []).slice(0, 8).map((x) => sl(x, 200)) }, prog: (w.prog || []).slice(0, 8).map((x) => [sl(x[0], 60), sl(x[1], 220)]), rules: (w.rules || []).slice(0, 10).map((x) => sl(x, 220)), days };
}
function cleanShop(sh) {
  if (!sh || !Array.isArray(sh.groups)) return null; return { title: sl(sh.title, 80), prep: (sh.prep || []).slice(0, 10).map((x) => sl(x, 240)), groups: sh.groups.slice(0, 12).map((g) => ({ g: sl(g.g, 40), items: (g.items || []).slice(0, 40).map((i) => ({ n: sl(i.n, 80), q: sl(i.q, 60) })) })) };
}
function shopAuto() {                                        // من الخطة: مجموع الجرامات الأسبوعي لكل صنف (وعدد المرات إن لم يكن بالجرام)
  const by = {}; (S.plan || []).forEach((d) => d.slots.forEach((sl2) => sl2.lines.forEach((l) => { const g = DATA.groups[l[0]] || 'أخرى', m = /(\d+(?:\.\d+)?)\s*جم/.exec(String(l[2] || '')); by[g] = by[g] || {}; const o = by[g][l[1]] = by[g][l[1]] || { g: 0, n: 0 }; o.n++; if (m) o.g += +m[1]; })));
  return { title: 'قائمة تسوّق الأسبوع', prep: [], groups: Object.keys(by).map((g) => ({ g, items: Object.keys(by[g]).map((n) => ({ n, q: by[g][n].g ? Math.round(by[g][n].g).toLocaleString('en') + ' جم في الأسبوع' : '× ' + by[g][n].n })) })) };
}
function planSeg() {
  const t = [['meals', 'وجباتي'], ['day', 'تخطيط اليوم']]; if (S.work) t.push(['work', 'تمريني']); t.push(['shop', 'قائمة التسوق']);
  return '<div class="segc ptseg" role="tablist" aria-label="أقسام خطتي">' + t.map((x) => '<button role="tab" class="' + ((S.pt || 'meals') === x[0] ? 'on' : '') + '" aria-selected="' + ((S.pt || 'meals') === x[0]) + '" data-act="pt" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
}
document.addEventListener('load', (e) => { const t = e.target; if (t && t.tagName === 'IFRAME' && /youtube-nocookie\.com/.test(t.src || '') && t.contentWindow) try { t.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube-nocookie.com'); } catch (x) { } }, true);
window.addEventListener('message', (e) => {            // خطأ من مشغّل يوتيوب (فيديو يمنع التضمين أو محذوف): يظهر رابط الفتح في يوتيوب بدل شاشة سوداء
  if (e.origin !== 'https://www.youtube-nocookie.com') return; let d; try { d = JSON.parse(e.data); } catch (x) { return; } if (!d || d.event !== 'onError') return;
  const f = document.querySelector('.wvf'); if (f) { const m = /embed\/([\w-]{11})/.exec((f.querySelector('iframe') || {}).src || ''); f.outerHTML = (m ? '<a class="btn full" href="https://www.youtube.com/watch?v=' + m[1] + '" target="_blank" rel="noopener noreferrer">▶ افتح الفيديو في يوتيوب</a>' : '') + '<p class="dim">تعذّر تشغيل الفيديو هنا؛ افتحه في يوتيوب.</p>'; }
});
function wvid(v, big) {
  if (!v) return '<p class="dim">لا فيديو لهذا التمرين بعد.</p>';
  if (v.yt && v.x) return '<a class="btn full" href="https://www.youtube.com/watch?v=' + v.yt + '" target="_blank" rel="noopener noreferrer">▶ افتح الفيديو في يوتيوب</a><p class="dim">صاحب هذا الفيديو لا يسمح بتشغيله داخل التطبيق.</p>';
  if (v.yt) return '<div class="wvf"><iframe src="https://www.youtube-nocookie.com/embed/' + v.yt + '?rel=0&playsinline=1&autoplay=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + '" title="فيديو التمرين" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="dim"><a href="https://www.youtube.com/watch?v=' + v.yt + '" target="_blank" rel="noopener noreferrer">لا يعمل هنا؟ افتحه في يوتيوب</a></p>';
  if (v.m) return '<video class="wvv" src="/m/' + v.m + '" controls playsinline preload="metadata"></video>';
  return '<a class="btn full" href="' + esc(v.url) + '" target="_blank" rel="noopener noreferrer">▶ افتح فيديو التمرين</a>';
}
function workView() {
  const W = S.work, wd = S.wd == null ? TODAY : S.wd, byD = {}; W.days.forEach((d) => { byD[d.d] = d; });
  const chips = WDN.map((n, i) => { const d = byD[i]; return '<button class="' + (wd === i ? 'on' : '') + (i === TODAY ? ' today' : '') + '" data-act="wkday" data-v="' + i + '"><b>' + esc(n.replace('ال', '')) + '</b><span>' + (d ? (d.kind === 'rest' ? '😌' : '🏋') : '—') + '</span></button>'; }).join('');
  const d = byD[wd]; let body;
  if (!d) body = '<section class="card"><p class="mut">لا برنامج لهذا اليوم.</p></section>';
  else if (d.kind === 'rest') body = '<section class="card stack"><h3>😌 ' + esc(d.name || 'راحة') + '</h3>' + (d.time ? '<p class="mut">' + esc(d.time) + '</p>' : '') + (d.note ? '<p class="dim">' + esc(d.note) + '</p>' : '') + '</section>';
  else {
    const dn = (S.wlog || {})[dkey(new Date())] || {}, doneN = d.ex.filter((e, j) => dn[wd + '_' + j]).length;
    body = '<section class="card stack"><div class="row" style="justify-content:space-between"><h3>🏋 ' + esc(d.name) + '</h3>' + (wd === TODAY ? '<span class="dim">' + doneN + ' من ' + d.ex.length + '</span>' : '') + '</div>' + (d.time ? '<p class="mut">⏰ ' + esc(d.time) + '</p>' : '') + (d.note ? '<p class="dim">' + esc(d.note) + '</p>' : '')
      + (W.warm.steps.length ? '<details class="wwm"><summary>' + esc(W.warm.t || 'الإحماء') + '</summary><ol class="steps">' + W.warm.steps.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol></details>' : '') + '</section>'
      + d.ex.map((e, j) => '<div class="card wex' + (dn[wd + '_' + j] && wd === TODAY ? ' fin' : '') + '"><button class="wxm" data-act="wex" data-v="' + wd + '_' + j + '" aria-label="' + esc(e.n) + ': تفاصيل وفيديو"><span class="wxn">' + (j + 1) + '</span><span class="wxt"><b>' + esc(e.n) + '</b>' + (e.en ? '<small>' + esc(e.en) + '</small>' : '') + '<span class="dim">' + esc(e.sr) + (e.rest ? ' • راحة ' + esc(e.rest) : '') + '</span>' + (wlLast(exKey(e)) && wlTop(wlLast(exKey(e)).sets) ? '<span class="wlt">آخر مرة: ' + wlFmt(wlTop(wlLast(exKey(e)).sets), exSets(e).sec) + '</span>' : '') + '</span>' + (e.v ? '<span class="wxp" aria-hidden="true">▶</span>' : '') + '</button>' + (wd === TODAY ? '<button class="wxc' + (dn[wd + '_' + j] ? ' on' : '') + '" data-act="wdone" data-v="' + wd + '_' + j + '" aria-pressed="' + !!dn[wd + '_' + j] + '" aria-label="تم">' + I('check') + '</button>' : '') + '</div>').join('');
  }
  const more = (W.prog.length ? '<section class="card stack"><h3>كيف تتطور كل أسبوع</h3>' + W.prog.map((x) => '<p><b>' + esc(x[0]) + ':</b> <span class="mut">' + esc(x[1]) + '</span></p>').join('') + '</section>' : '') + (W.rules.length ? '<section class="card stack"><h3>قواعد مهمة</h3><ul class="plist">' + W.rules.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></section>' : '');
  return '<div class="row" style="justify-content:space-between"><h2>تمريني</h2></div>' + planSeg() + (W.intro ? '<div class="dim">' + esc(W.intro) + '</div>' : '') + '<div class="daychips">' + chips + '</div>' + body + more;
}
const SH_CUR = [['ر.س', 'ريال سعودي'], ['ج.م', 'جنيه مصري'], ['د.إ', 'درهم إماراتي'], ['د.ك', 'دينار كويتي'], ['ر.ق', 'ريال قطري'], ['د.ب', 'دينار بحريني'], ['ر.ع', 'ريال عماني'], ['د.أ', 'دينار أردني']];
const shCur = () => S.shopCur || ({ 'مصر': 'ج.م', 'الإمارات': 'د.إ', 'الكويت': 'د.ك', 'قطر': 'ر.ق', 'البحرين': 'د.ب', 'عُمان': 'ر.ع', 'الأردن': 'د.أ' }[S.p.nat] || 'ر.س');
const shMoney = (x) => (Math.round(x * 100) / 100).toLocaleString('en', { maximumFractionDigits: 2 });
function shopSum() {                                       // التكلفة: ما سُعِّر، وما اشتُري، والمتبقي، ونصيب اليوم والشهر، ومقارنة بالميزانية
  const sh = S.shop || shopAuto(), px = S.shopPx || {}, ok = S.shopOk || {}; let tot = 0, got = 0, np = 0, n = 0;
  sh.groups.forEach((g, gi) => g.items.forEach((it, ii) => { n++; const v = +px[it.n]; if (v > 0) { tot += v; if (ok[gi + '_' + ii]) got += v; } else np++; }));
  const cur = shCur(), bud = +S.shopBud || 0;
  return '<div class="shsum" id="shsum"><div class="shtot"><small>تكلفة الخطة لهذا الأسبوع</small><b>' + shMoney(tot) + ' <span>' + cur + '</span></b></div><div class="shgrid"><div><small>اشتريتَ</small><b>' + shMoney(got) + '</b></div><div><small>المتبقي</small><b>' + shMoney(tot - got) + '</b></div><div><small>لليوم</small><b>' + shMoney(tot / 7) + '</b></div><div><small>للشهر (≈)</small><b>' + shMoney(tot * 30 / 7) + '</b></div></div>'
    + (bud > 0 ? '<div class="bar sbar"><i style="width:' + Math.min(100, Math.round(tot / bud * 100)) + '%;' + (tot > bud ? 'background:var(--coral)' : '') + '"></i></div><p class="' + (tot > bud ? 'err' : 'dim') + '">' + (tot > bud ? 'تتجاوز ميزانيتك بـ ' + shMoney(tot - bud) + ' ' + cur : 'تبقى من ميزانيتك ' + shMoney(bud - tot) + ' ' + cur) + '</p>' : '')
    + (np && n ? '<p class="dim">' + np + ' بند بلا سعر بعد، أدخل سعر الشراء بجانب كل بند.</p>' : '') + '</div>';
}
function shopView() {
  const sh = S.shop || shopAuto(), ok = S.shopOk || {}, px = S.shopPx || {}; let all = 0, got = 0;
  const gs = sh.groups.map((g, gi) => '<section class="card stack"><h3>' + esc(g.g) + '</h3>' + g.items.map((it, ii) => { const k = gi + '_' + ii; all++; if (ok[k]) got++; return '<div class="shi' + (ok[k] ? ' on' : '') + '"><button class="shb" data-act="shk" data-v="' + k + '" aria-pressed="' + !!ok[k] + '"><span class="ck">' + (ok[k] ? '✓' : '') + '</span><span class="shn">' + esc(it.n) + '</span><span class="dim">' + esc(it.q) + '</span></button><input class="px" inputmode="decimal" data-px="' + esc(it.n) + '" placeholder="السعر" aria-label="سعر ' + esc(it.n) + '" value="' + esc(px[it.n] > 0 ? px[it.n] : '') + '"></div>'; }).join('') + '</section>').join('');
  return '<div class="row" style="justify-content:space-between"><h2>قائمة التسوق</h2><button class="btn sm sec" data-act="shreset">' + I('reset') + ' من جديد</button></div>' + planSeg() + '<div class="dim">' + esc(sh.title || '') + ' • اشتريتَ ' + got + ' من ' + all + '</div><div class="bar sbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + all + '" aria-valuenow="' + got + '"><i style="width:' + (all ? Math.round(got / all * 100) : 0) + '%"></i></div>'
    + '<section class="card stack shcalc"><h3>🧮 حاسبة التكلفة</h3>' + shopSum() + '<div class="row"><label class="dim" for="shCur">العملة</label><select class="inp" id="shCur" data-shcur>' + SH_CUR.map((c) => '<option value="' + c[0] + '"' + (shCur() === c[0] ? ' selected' : '') + '>' + c[0] + ' — ' + c[1] + '</option>').join('') + '</select></div><div class="row"><label class="dim" for="shBud">ميزانية الأسبوع (اختياري)</label><input class="inp" id="shBud" inputmode="decimal" data-shbud placeholder="مثال: 800" value="' + esc(+S.shopBud > 0 ? S.shopBud : '') + '"></div><p class="dim">اكتب ما دفعتَه (أو ما تتوقعه) لكل بند، فيحسب التطبيق تكلفة الخطة، وتعرف كم تحتاج كل أسبوع وكل شهر لتحسب ميزانيتك. الأسعار تبقى على جوالك فقط.</p></section>'
    + (sh.prep.length ? '<details class="card wwm"><summary>تحضير الأسبوع</summary><ol class="steps">' + sh.prep.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol></details>' : '') + gs;
}

// ---- 0.73: حاسبة العدّات والأوزان لكل تمرين: تسجّل مجموعاتك (وزن × عدّات)، فتتذكّر آخر مرة وتقترح الزيادة، وتحسب الحجم وأفضل مجموعة والحد الأقصى التقديري (Epley)
const exKey = (e) => String(e.n || '').slice(0, 80);
function exSets(e) {
  const m = /^(\d+)\s*×\s*(\d+)(?:\s*-\s*(\d+))?/.exec(String(e.sr || '').replace(/\s+/g, ' ')); const n = m ? Math.min(10, +m[1]) : 3, a = m ? +m[2] : 10, b = m && m[3] ? +m[3] : a;
  return { n, lo: Math.min(a, b), hi: Math.max(a, b), sec: /\sث/.test(e.sr || '') };
}
const wlogs = (k) => ((S.wlogs || {})[k] || []).slice().sort((a, b) => a.ts - b.ts);
const wlTop = (ss) => (ss || []).filter((x) => x.r > 0).reduce((t, x) => !t || x.w > t.w || (x.w === t.w && x.r > t.r) ? x : t, null);
const wlN = (x) => String(Math.round(x * 100) / 100);
function wlLast(k) { const t = dkey(new Date()), a = wlogs(k).filter((x) => x.d !== t); return a[a.length - 1] || null; }
const wlFmt = (x, sec) => (x.w > 0 ? wlN(x.w) + ' كجم × ' : '') + wlN(x.r) + (sec ? ' ث' : '');
function wlCalc(ss) { let vol = 0, reps = 0, best = null; (ss || []).forEach((x) => { if (x.r > 0) { reps += x.r; vol += (x.w || 0) * x.r; const e1 = x.w > 0 && x.r <= 12 ? x.w * (1 + x.r / 30) : 0; if (!best || e1 > best) best = e1; } }); return { vol, reps, e1: best || 0 }; }
function wlInit(k, e) {
  const ex = exSets(e), last = wlLast(k), td = wlogs(k).filter((x) => x.d === dkey(new Date())).pop(), src = td || last;
  V.wl = { k, n: ex.n, sets: Array.from({ length: Math.max(ex.n, src ? src.sets.length : 0) }, (_, i) => { const q = src && src.sets[i]; return { w: q && q.w > 0 ? String(q.w) : '', r: td && q ? String(q.r) : '' }; }) };
}
function wlSum() {
  const ss = (V.wl ? V.wl.sets : []).map((x) => ({ w: parseFloat(numOnly(x.w)) || 0, r: parseFloat(numOnly(x.r)) || 0 })), c = wlCalc(ss);
  return '<div class="wlsum" id="wlsum"><div><small>مجموع العدّات</small><b>' + wlN(c.reps) + '</b></div><div><small>الحجم (كجم)</small><b>' + wlN(c.vol) + '</b></div><div><small>أقصى تقديري</small><b>' + (c.e1 ? wlN(c.e1) : '—') + '</b></div></div>';
}
function wlHtml(k, e) {
  if (!V.wl || V.wl.k !== k) wlInit(k, e); const ex = exSets(e), last = wlLast(k), hist = wlogs(k).slice(-5).reverse(), w = V.wl;
  let hint = ''; if (last) { const lt = last.sets.filter((x) => x.r > 0); if (lt.length >= ex.n && lt.every((x) => x.r >= ex.hi)) hint = '<p class="wlhint">أتممتَ ' + ex.hi + ' عدّة في كل المجموعات آخر مرة: زد الوزن زيادة صغيرة هذه المرة وارجع لأقل عدّات (' + ex.lo + ').</p>'; else hint = '<p class="dim">الهدف: ' + ex.lo + (ex.hi !== ex.lo ? '–' + ex.hi : '') + (ex.sec ? ' ثانية' : ' عدّة') + ' في كل مجموعة. ثبّت الوزن حتى تبلغ ' + ex.hi + ' في كلها.</p>'; }
  const rows = w.sets.map((q, i) => '<div class="wlr"><b>' + (i + 1) + '</b><div class="stp"><button data-act="wlstep" data-v="' + i + '|w|-2.5" aria-label="أنقص الوزن">−</button><input class="wli" id="wlw_' + i + '" data-wl="' + i + '|w" inputmode="decimal" placeholder="' + (last && last.sets[i] && last.sets[i].w > 0 ? wlN(last.sets[i].w) : 'كجم') + '" value="' + esc(q.w) + '" aria-label="الوزن للمجموعة ' + (i + 1) + '"><button data-act="wlstep" data-v="' + i + '|w|2.5" aria-label="زد الوزن">+</button></div><span class="dim">×</span><div class="stp"><button data-act="wlstep" data-v="' + i + '|r|-1" aria-label="أنقص العدّات">−</button><input class="wli" id="wlr_' + i + '" data-wl="' + i + '|r" inputmode="numeric" placeholder="' + (last && last.sets[i] ? wlN(last.sets[i].r) : (ex.sec ? 'ث' : 'عدّات')) + '" value="' + esc(q.r) + '" aria-label="' + (ex.sec ? 'الثواني' : 'العدّات') + ' للمجموعة ' + (i + 1) + '"><button data-act="wlstep" data-v="' + i + '|r|1" aria-label="زد العدّات">+</button></div></div>').join('');
  return '<h3>🏋 سجّل أداءك</h3>' + (last ? '<div class="wllast"><b>آخر مرة (' + new Date(last.ts).toLocaleDateString('ar', { day: 'numeric', month: 'short' }) + '):</b> ' + last.sets.filter((x) => x.r > 0).map((x) => wlFmt(x, ex.sec)).join(' • ') + '<button class="btn sm sec" data-act="wlrep">كرّرها</button></div>' : '<p class="dim">لا سجل سابق لهذا التمرين: ما تسجّله اليوم تراه هنا في المرة القادمة.</p>') + hint + rows
    + '<div class="row"><button class="btn sm sec" data-act="wladd">+ مجموعة</button><button class="btn sm sec" data-act="wldel"' + (w.sets.length <= 1 ? ' disabled' : '') + '>− مجموعة</button></div>' + wlSum()
    + '<button class="btn full" data-act="wlsave">' + I('check') + ' حفظ في سجلي</button>' + (hist.length ? '<h3>سجلي</h3><ul class="plist wlh">' + hist.map((x) => { const t = wlTop(x.sets); return '<li><b>' + new Date(x.ts).toLocaleDateString('ar', { day: 'numeric', month: 'short' }) + '</b> ' + (t ? wlFmt(t, ex.sec) : '') + ' <span class="dim">(' + x.sets.filter((q) => q.r > 0).length + ' مجموعات)</span></li>'; }).join('') + '</ul>' : '');
}

// ---- 0.74: مكتبة التمارين (يرسلها الأخصائي لكل عملائه): بحث ومجموعات عضلية، وتفتح بالفيديو وطريقة الأداء وسجل الأوزان
function cleanLib(a) {
  if (!Array.isArray(a)) return []; return a.slice(0, 300).map((e) => ({ n: sl(e && e.n, 80), en: sl(e && e.en, 60), g: sl(e && e.g, 30), s: e && e.s === 'home' ? 'home' : 'gym', f: sl(e && e.f, 60), cues: (e && Array.isArray(e.cues) ? e.cues : []).slice(0, 10).map((c) => sl(c, 240)), v: cleanVid(e && e.v) })).filter((e) => e.n);
}
const LIB_DEF = [{"n":"ضغط دمبل على بنش مائل","en":"Incline DB Press","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"صدر","cues":["البنش على زاوية 30 درجة تقريبًا","الكتف للخلف ولأسفل، والكوع بزاوية 45 درجة عن الجسم","انزل ببطء 3 ثوانٍ حتى تحس بتمدد الصدر"],"v":{"yt":"rLcGx-tcRQI"}},{"n":"سحب أمامي بالكابل","en":"Lat Pulldown","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"ظهر","cues":["امسك البار أعرض من الكتف قليلًا","اسحب البار لأعلى الصدر بالكوع وليس باليد","لا تمل للخلف كثيرًا ولا تهز جسمك"],"v":{"yt":"aHRTg4Igae4"}},{"n":"سحب أرضي بالكابل جالس","en":"Seated Cable Row","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"ظهر","cues":["الظهر مستقيم والصدر مرفوع","اسحب المقبض لأسفل البطن واضغط لوحي الكتف معًا","ارجع ببطء دون أن ينحني ظهرك"],"v":{"yt":"YjLd95Icvo4"}},{"n":"ضغط أكتاف دمبل جالس","en":"Seated DB Shoulder Press","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أكتاف","cues":["ظهرك ملاصق للمسند","ابدأ والدمبل بمستوى الأذن","ادفع لأعلى دون قفل الكوع بقوة"],"v":{"yt":"0bkcFr5sALI"}},{"n":"رفرفة جانبي دمبل","en":"Lateral Raise","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أكتاف","cues":["وزن خفيف وانحناء بسيط في الكوع","ارفع حتى مستوى الكتف فقط","لا تستخدم الهز والمرجحة"],"v":{"yt":"S9Nnsa-MVKQ"}},{"n":"بايسبس بار EZ","en":"EZ Bar Curl","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"ذراعين","cues":["الكوع ثابت بجانب الجسم","ارفع حتى انقباض كامل ثم انزل ببطء","لا تهز الظهر لرفع الوزن"],"v":{"yt":"UgodiEuKEe8"}},{"n":"ترايسبس حبل كابل","en":"Rope Pushdown","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"ذراعين","cues":["الكوع ملتصق بالجسم ولا يتحرك","افرد الذراع كاملًا وافتح الحبل في الأسفل","ارجع ببطء حتى زاوية 90 درجة"],"v":{"yt":"_zgFWq1wvO4"}},{"n":"بلانك","en":"Plank","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"بطن","cues":["الجسم خط مستقيم من الرأس للكعب","شد البطن والمؤخرة","لا ترفع الحوض ولا تتركه ينزل"],"v":{"yt":"xXS89l_l6kU"}},{"n":"دفع أرجل بالجهاز","en":"Leg Press","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أرجل","cues":["القدمان بعرض الكتف في منتصف اللوح","انزل حتى زاوية 90 درجة دون رفع الحوض","لا تقفل الركبة في الأعلى"],"v":{"yt":"KaLc79eROiI"}},{"n":"رفعة رومانية دمبل","en":"DB Romanian Deadlift","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أرجل","cues":["ركبة مثنية قليلًا وثابتة","ادفع الحوض للخلف والظهر مستقيم","انزل حتى تحس بشد خلف الفخذ ثم ارجع"],"v":{"yt":"C_FYH6SBhxk"}},{"n":"رفرفة أمامي أرجل","en":"Leg Extension","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أرجل","cues":["اضبط المقعد بحيث الركبة على محور الجهاز","افرد الرجل كاملة وثبت ثانية","انزل ببطء"],"v":{"yt":"18ujHaNzihs"}},{"n":"رفرفة خلفي أرجل نائم","en":"Lying Leg Curl","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أرجل","cues":["الحوض ملاصق للجهاز","اثنِ الركبة لأقصى مدى","انزل ببطء دون إسقاط الوزن"],"v":{"yt":"JCQXMZHiMb8"}},{"n":"سمانة واقف","en":"Standing Calf Raise","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أرجل","cues":["انزل بالكعب لأقصى تمدد","اصعد على أطراف الأصابع وثبت ثانية","حركة بطيئة بدون نطّ"],"v":{"yt":"ePeEKog98uE"}},{"n":"بطن بالكابل","en":"Cable Crunch","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"بطن","cues":["اجثُ على الركبتين والحبل بجانب الرأس","اثنِ العمود الفقري لأسفل بعضلات البطن","الحوض ثابت ولا تسحب بيدك","الفيديو بالإنجليزية؛ يكفي مشاهدة الحركة."],"v":{"yt":"kc0PRn372lo"}},{"n":"هامر دمبل","en":"Hammer Curl","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"ذراعين","cues":["قبضة محايدة (الإبهام لأعلى)","الكوع ثابت","انزل ببطء"],"v":{"yt":"05r7Nu8qc70"}},{"n":"ترايسبس خلف الرأس دمبل","en":"Overhead DB Triceps","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"ذراعين","cues":["أمسك دمبل بالكفين فوق الرأس","انزل خلف الرأس والكوع يشير للأعلى","افرد الذراع كاملًا"],"v":{"yt":"XNB-HKi4pdA"}},{"n":"ضغط صدر بالجهاز","en":"Machine Chest Press","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"صدر","cues":["المقابض بمستوى منتصف الصدر","ادفع دون رفع الكتفين","ارجع ببطء حتى تمدد الصدر"],"v":{"yt":"jh5QDzig4_0"}},{"n":"سحب بصدر مسنود","en":"Chest-Supported Row","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"صدر","cues":["صدرك ملاصق للمسند","اسحب بالكوع واضغط لوحي الكتف","لا ترفع صدرك عن المسند","الفيديو بالإنجليزية؛ يكفي مشاهدة الحركة."],"v":{"yt":"QpLTp2AJ_cI"}},{"n":"عقلة بالمساعدة","en":"Assisted Pull-up","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"ظهر","cues":["اختر وزن مساعدة يسمح بأداء نظيف","اسحب حتى يصل الذقن فوق البار","انزل ببطء حتى فرد الذراع","الفيديو بالإنجليزية؛ يكفي مشاهدة الحركة."],"v":{"yt":"gx0RWT7WbmA"}},{"n":"فراشة صدر","en":"Pec Deck","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"صدر","cues":["الكوع مثني قليلًا وثابت","اجمع الذراعين أمام الصدر وثبت","ارجع ببطء لتمدد مريح"],"v":{"yt":"aMnG6Lo8LEo"}},{"n":"رفرفة خلفي أكتاف","en":"Rear Delt Fly","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"صدر","cues":["وزن خفيف","افتح الذراعين للجانب بالكتف الخلفي","لا تضغط لوحي الكتف بقوة"],"v":{"yt":"bMGKaQLIwm8"}},{"n":"رفرفة جانبي كابل","en":"Cable Lateral Raise","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أكتاف","cues":["الكابل من أسفل الجهة المقابلة","ارفع حتى مستوى الكتف","تحكم في النزول"],"v":{"yt":"t1hrwX5llwg"}},{"n":"بايسبس دمبل على بنش مائل","en":"Incline DB Curl","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"صدر","cues":["اجلس على بنش مائل والذراع متدلٍّ خلف الجسم","ارفع دون تحريك الكوع للأمام","انزل ببطء حتى فرد الذراع كاملًا","الفيديو بالإنجليزية؛ يكفي مشاهدة الحركة."],"v":{"yt":"DCe8f6vMe9A"}},{"n":"ترايسبس كابل خلف الرأس","en":"Overhead Cable Extension","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"ذراعين","cues":["أدر ظهرك للكابل والحبل خلف الرأس","افرد الذراعين للأمام والأعلى","الكوع ثابت قرب الرأس"],"v":{"yt":"ZxEGDzMN99M"}},{"n":"سكوات جوبلت أو سميث","en":"Goblet / Smith Squat","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أرجل","cues":["القدمان بعرض الكتف والصدر مرفوع","انزل كأنك تجلس على كرسي والركبة باتجاه الأصابع","الكعب ملاصق للأرض","الفيديو بالإنجليزية؛ يكفي مشاهدة الحركة."],"v":{"yt":"rtfktfKOv2g"}},{"n":"رفع حوض","en":"Hip Thrust","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أرجل","cues":["أعلى الظهر على البنش والبار على الحوض","ادفع بالكعب واعصر المؤخرة في الأعلى","لا تقوس أسفل الظهر"],"v":{"yt":"1c5z8nEigoI"}},{"n":"طعنات مشي دمبل","en":"Walking Lunges","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أرجل","cues":["خطوة متوسطة والجذع مستقيم","الركبة الخلفية تقترب من الأرض","ادفع بكعب القدم الأمامية"],"v":{"yt":"ty9aAjPVuN4"}},{"n":"رفرفة خلفي جالس","en":"Seated Leg Curl","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أرجل","cues":["اضبط المسند فوق الركبة","اثنِ لأقصى مدى","انزل ببطء"],"v":{"yt":"DfmEb-5HvNQ"}},{"n":"سمانة جالس","en":"Seated Calf Raise","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"أرجل","cues":["الوسادة فوق الركبة","تمدد كامل لأسفل وثبت في الأعلى","حركة بطيئة"],"v":{"yt":"JxM9Kg7q3j4"}},{"n":"رفع ركبة معلق","en":"Hanging Knee Raise","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"عام","cues":["تعلق على البار أو جهاز الكابتن","ارفع الركبتين للصدر بلف الحوض","بدون مرجحة","الفيديو بالإنجليزية؛ يكفي مشاهدة الحركة."],"v":{"yt":"KhPTiWP6lB4"}},{"n":"هامر بالحبل","en":"Rope Hammer Curl","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"ذراعين","cues":["الكابل من أسفل والقبضة محايدة","الكوع ثابت","عصر في الأعلى","الفيديو بالإنجليزية؛ يكفي مشاهدة الحركة."],"v":{"yt":"mGR-KmEIaQk"}},{"n":"غطس بالجهاز","en":"Machine Dips","s":"gym","f":"برنامج التمرين | أحمد حامد","g":"عام","cues":["الكتف بعيدًا عن الأذن","انزل حتى زاوية 90 درجة في الكوع","ادفع للأعلى دون قفل قوي"],"v":{"yt":"fD-uKfgxnU0"}},{"n":"ضغط (بوش أب)","en":"Push-Up","s":"home","f":"","g":"صدر","cues":["اليدان أوسع قليلاً من الكتفين والجسم خط مستقيم","انزل حتى يقارب صدرك الأرض ثم ادفع بقوة","شدّ البطن ولا تُرخِ الظهر"],"v":{"url":"https://www.youtube.com/results?search_query=push+up+form"}},{"n":"ضغط على الركبتين","en":"Knee Push-Up","s":"home","f":"","g":"صدر","cues":["مبتدئ: ابدأ على الركبتين مع بقاء الظهر مستقيماً","انزل ببطء ثم ادفع للأعلى"],"v":{"url":"https://www.youtube.com/results?search_query=knee+push+up+form"}},{"n":"سكوات بوزن الجسم","en":"Bodyweight Squat","s":"home","f":"","g":"أرجل","cues":["القدمان بعرض الكتفين","اجلس للخلف كأنك تجلس على كرسي والصدر مرفوع","الركبتان باتجاه أصابع القدم، وادفع بالكعبين"],"v":{"url":"https://www.youtube.com/results?search_query=bodyweight+squat+form"}},{"n":"اندفاع (لانج) ثابت","en":"Split Squat","s":"home","f":"","g":"أرجل","cues":["خطوة كبيرة للأمام والجذع مستقيم","انزل حتى تقارب الركبة الخلفية الأرض","بدّل الرجل بعد المجموعة"],"v":{"url":"https://www.youtube.com/results?search_query=split+squat+form"}},{"n":"جسر الأرداف","en":"Glute Bridge","s":"home","f":"","g":"أرجل","cues":["استلقِ والركبتان مثنيتان والقدمان على الأرض","ارفع الحوض بعصر الأرداف وتوقف ثانية","لا تُقوِّس أسفل الظهر"],"v":{"url":"https://www.youtube.com/results?search_query=glute+bridge+form"}},{"n":"رفع السمانة واقفاً","en":"Standing Calf Raise","s":"home","f":"","g":"أرجل","cues":["اصعد على أطراف القدمين ببطء","توقف ثانية في الأعلى ثم انزل بتحكم"],"v":{"url":"https://www.youtube.com/results?search_query=standing+calf+raise"}},{"n":"بلانك","en":"Plank","s":"home","f":"","g":"بطن","cues":["الساعدان على الأرض والجسم خط مستقيم","شدّ البطن والأرداف ولا ترفع الحوض","تنفّس بانتظام"],"v":{"url":"https://www.youtube.com/results?search_query=plank+form"}},{"n":"كرنش بطن","en":"Crunch","s":"home","f":"","g":"بطن","cues":["الركبتان مثنيتان واليدان بجانب الرأس دون شدّ الرقبة","ارفع الكتفين فقط بعصر البطن"],"v":{"url":"https://www.youtube.com/results?search_query=crunch+form"}},{"n":"بيرد دوغ","en":"Bird Dog","s":"home","f":"","g":"بطن","cues":["على اليدين والركبتين، مدّ ذراعاً ورجلاً متعاكستين","ثبّت الحوض دون ميلان وارجع ببطء"],"v":{"url":"https://www.youtube.com/results?search_query=bird+dog+exercise"}},{"n":"تمدد الكوبرا","en":"Cobra Stretch","s":"home","f":"","g":"ظهر","cues":["استلقِ على البطن وادفع الصدر للأعلى بلطف","الكتفان بعيدان عن الأذنين، دون ألم"],"v":{"url":"https://www.youtube.com/results?search_query=cobra+stretch"}},{"n":"ضغط الكتف بالجلوس بزجاجتين","en":"Bottle Shoulder Press","s":"home","f":"","g":"أكتاف","cues":["استخدم زجاجتين مملوءتين كوزن","ادفع للأعلى دون قوس في الظهر وانزل ببطء"],"v":{"url":"https://www.youtube.com/results?search_query=shoulder+press+at+home"}},{"n":"رفع جانبي بزجاجتين","en":"Bottle Lateral Raise","s":"home","f":"","g":"أكتاف","cues":["ارفع الذراعين جانباً حتى مستوى الكتف","الكوعان مثنيان قليلاً، والنزول ببطء"],"v":{"url":"https://www.youtube.com/results?search_query=lateral+raise+at+home"}},{"n":"مشي في المكان","en":"March in Place","s":"home","f":"","g":"كارديو","cues":["ارفع الركبتين وحرّك الذراعين بإيقاع ثابت","ابدأ 5 دقائق وزد تدريجياً"],"v":{"url":"https://www.youtube.com/results?search_query=march+in+place+workout"}},{"n":"قفز نجمي","en":"Jumping Jacks","s":"home","f":"","g":"كارديو","cues":["اهبط على مقدمة القدم بنعومة","إن شعرت بألم في الركبة فاستبدله بالمشي في المكان"],"v":{"url":"https://www.youtube.com/results?search_query=jumping+jacks+form"}}];
function libAll() {
  const a = S.lib || [], have = {}; a.forEach((e) => { have[e.n] = 1; }); return a.concat(cleanLib(LIB_DEF).filter((e) => !have[e.n]));   // مكتبة مضمَّنة تظهر حتى لو لم يرسل الأخصائي مكتبته
}
function libRow(e, i) {
  return '<div class="card wex lbi" data-q="' + esc((e.n + ' ' + e.en + ' ' + e.g).toLowerCase()) + '"><button class="wxm" data-act="lib" data-v="' + i + '" aria-label="' + esc(e.n) + ': تفاصيل وفيديو"><span class="wxt"><b>' + esc(e.n) + '</b>' + (e.en ? '<small>' + esc(e.en) + '</small>' : '') + (e.g ? '<span class="dim">' + esc(e.g) + '</span>' : '') + (wlLast(exKey(e)) && wlTop(wlLast(exKey(e)).sets) ? '<span class="wlt">آخر مرة: ' + wlFmt(wlTop(wlLast(exKey(e)).sets), false) + '</span>' : '') + '</span>' + (e.v ? '<span class="wxp" aria-hidden="true">▶</span>' : '') + '</button></div>';
}
function tabLib() {
  const L = libAll(), sec = V.ls === 'home' ? 'home' : 'gym', M = L.map((e, i) => [e, i]).filter((x) => x[0].s === sec), gs = [], g0 = V.lg || '';
  M.forEach((x) => { if (x[0].g && gs.indexOf(x[0].g) < 0) gs.push(x[0].g); });
  const seg = '<div class="segc" role="tablist" aria-label="أقسام المكتبة">' + [['gym', '🏋 تمارين النادي'], ['home', '🏠 تمارين منزلية']].map((x) => '<button role="tab" class="' + (sec === x[0] ? 'on' : '') + '" aria-selected="' + (sec === x[0]) + '" data-act="ls" data-v="' + x[0] + '">' + x[1] + ' <small>' + L.filter((e) => e.s === x[0]).length + '</small></button>').join('') + '</div>';
  const chips = gs.length > 1 ? '<div class="chips"><button class="chip' + (g0 ? '' : ' on') + '" data-act="lg" data-v="">الكل</button>' + gs.map((g) => '<button class="chip' + (g0 === g ? ' on' : '') + '" data-act="lg" data-v="' + esc(g) + '">' + esc(g) + '</button>').join('') + '</div>' : '';
  const M2 = M.filter((x) => !g0 || x[0].g === g0); let body;
  if (!M.length) body = '<section class="card"><p class="mut">' + (sec === 'home' ? 'لا تمارين منزلية بعد. سيضيفها أخصائيك هنا.' : 'لا تمارين بعد.') + '</p></section>';
  else if (sec === 'home') body = '<div class="stack" id="libl">' + M2.map((x) => libRow(x[0], x[1])).join('') + '</div>';
  else { const fs = []; M2.forEach((x) => { const f = x[0].f || 'تمارين عامة'; let o = fs.filter((q) => q.f === f)[0]; if (!o) fs.push(o = { f, a: [] }); o.a.push(x); });
    body = '<div class="stack" id="libl">' + fs.map((o, k) => '<details class="card lbf" ' + (k === 0 ? 'open' : '') + '><summary><span class="lbfi" aria-hidden="true">📁</span> <b>' + esc(o.f) + '</b> <small class="dim">' + o.a.length + ' تمريناً</small></summary><div class="stack">' + o.a.map((x) => libRow(x[0], x[1])).join('') + '</div></details>').join('') + '</div>'; }
  return '<div class="row" style="justify-content:space-between"><h2>مكتبة التمارين</h2><span class="dim">' + L.length + ' تمريناً</span></div>' + seg + '<input class="inp" id="libq" data-lq="1" type="search" placeholder="ابحث عن تمرين…" aria-label="بحث في مكتبة التمارين">' + chips + body;
}
function libSheet(i) {
  const e = libAll()[i]; if (!e) return ['', '']; return [esc(e.n), (e.en ? '<p class="dim" dir="ltr" style="text-align:right">' + esc(e.en) + '</p>' : '') + (e.g ? '<p class="mut">' + esc(e.g) + '</p>' : '') + wvid(e.v) + (e.cues.length ? '<h3>طريقة الأداء الصحيحة</h3><ul class="plist">' + e.cues.map((c) => '<li>' + esc(String(c).replace(/^[•\s]+/, '')) + '</li>').join('') + '</ul>' : '') + wlHtml(exKey(e), e)];
}
function wexSheet(k) {
  const [di, ei] = k.split('_').map(Number), d = S.work.days.find((x) => x.d === di), e = d && d.ex[ei]; if (!e) return ['', ''];
  return [esc(e.n), (e.en ? '<p class="dim" dir="ltr" style="text-align:right">' + esc(e.en) + '</p>' : '') + wvid(e.v) + '<p class="mut"><b>' + esc(e.sr) + '</b>' + (e.rest ? ' • راحة ' + esc(e.rest) : '') + '</p>' + (e.cues.length ? '<h3>طريقة الأداء الصحيحة</h3><ul class="plist">' + e.cues.map((c) => '<li>' + esc(String(c).replace(/^[•\s]+/, '')) + '</li>').join('') + '</ul>' : '') + wlHtml(exKey(e), e)];
}
function planMeals(d) {                            // 0.97: اليوم: الوجبة التي عليها الدور بطبقها وماء ما قبلها، والباقي قائمة منسدلة؛ الأيام الأخرى كما هي
  const sl = dayPlan(d).slots; if (d !== TODAY) return sl.map((s, si) => mealCard(d, si, s, false)).join('');
  const nx = nextMeal(d), L = dl(d), rest = sl.map((s, si) => {
    if (si === nx) return ''; if (V.openMeal === si) return '<div class="pmopen">' + preWater(d, si) + mealCard(d, si, s, true) + '<button class="btn sm sec pmfold" data-act="mealOpen" data-v="' + si + '">طيّ ' + esc(s.name) + '</button></div>';
    const all = s.lines.every((l, li) => L.ck[si + '_' + li]), sk = L.skip[si], dn = s.lines.filter((l, li) => L.ck[si + '_' + li]).length;
    return '<button class="t2row pmrow' + (all ? ' done' : '') + '" data-act="mealOpen" data-v="' + si + '" aria-expanded="false"><span class="tm">' + esc(hm12(s.time)) + '</span><b>' + mealIc(s.name) + esc(s.name) + '</b><span class="t2st">' + (all ? I('check') + ' تمّت' : sk ? 'لم آكلها' : dn ? dn + ' من ' + s.lines.length : '') + '</span>' + I('back') + '</button>'; }).join('');
  return '<h2 class="mealsh">وجبتك الآن</h2>' + preWater(d, nx) + mealPlate(d, nx) + mealCard(d, nx, sl[nx], true) + (rest ? '<h2 class="mealsh">باقي وجبات اليوم</h2><div class="t2list pmlist">' + rest + '</div>' : '');
}
// ---- 0.98: «تخطيط اليوم»: مفكرة يومية في «خطتي». أهداف تلقائية من الخطة تُشطب وحدها، وأهداف يكتبها العميل يشطبها بقلم رصاص.
// غير المنجز من أهدافه ينتقل لليوم التالي تلقائياً موسوماً «من أمس» (مرتين على الأكثر ثم يسقط)، ويرى الأخصائي نسبة الإنجاز فقط (لا النصوص)
const PL_IDEAS = ['أنام 7 ساعات على الأقل', 'أجهّز وجبة الغد', 'أمشي 10 دقائق بعد العشاء', 'بلا سكر مضاف اليوم', 'أبتعد عن الشاشة قبل النوم بنصف ساعة', 'أطبخ في البيت بدل الطلب من الخارج'];   // مسودة نصوص بانتظار موافقة المالك
function plDay(k) {
  S.pl = S.pl || {}; if (S.pl[k]) return S.pl[k];
  const prev = Object.keys(S.pl).filter((x) => x < k).sort().pop(), carry = prev && k === dkey(new Date(now())) ? (S.pl[prev].items || []).filter((x) => !x.done && (x.c || 0) < 2).map((x) => ({ id: x.id, t: x.t, c: (x.c || 0) + 1, done: 0 })) : [];
  S.pl[k] = { items: carry, hide: {} }; const ks = Object.keys(S.pl).sort(); if (ks.length > 21) ks.slice(0, ks.length - 21).forEach((x) => delete S.pl[x]);
  return S.pl[k];
}
function plAuto(k) {                                 // [{id, t, done, prog, go}] من خطة اليوم: الوجبات، الماء، الحركة، العادات
  if (!S.plan) return []; const dow = new Date(k + 'T12:00:00').getDay(), sl = dayPlan(dow).slots, L = S.log[k] || { ck: {}, skip: {}, water: 0 }, g = hWaterGoal(), out = [];
  const fin = sl.filter((s, si) => (L.skip || {})[si] || s.lines.every((l, li) => (L.ck || {})[si + '_' + li])).length;
  out.push({ id: 'meals', ic: 'utensils', t: 'آكل وجباتي في مواعيدها', done: sl.length && fin === sl.length, prog: fin + ' من ' + sl.length + ' وجبات', go: 'meals' });
  out.push({ id: 'water', ic: 'glass', t: 'أشرب ماء اليوم كاملاً', done: (L.water || 0) >= g, prog: (L.water || 0) + ' من ' + g + ' أكواب', go: 'water' });
  const H = L.h || {}, mv = moveFrac(k); out.push({ id: 'move', ic: 'walk', t: 'أتحرك 30 دقيقة', done: mv >= 1, prog: H.steps ? (+H.steps).toLocaleString('en-US') + ' خطوة' : (+H.move || +H.walkMin) ? Math.max(+H.move || 0, +H.walkMin || 0) + ' دقيقة' : 'سجّل مشيك أو تمرينك', go: 'move' });
  const hb = hList().filter((id) => id !== 'water'); if (hb.length) { const ok = hb.filter((id) => hOkDay(id, k)).length; out.push({ id: 'habits', ic: 'sparkle', t: 'أكمل عاداتي', done: ok === hb.length, prog: ok + ' من ' + hb.length + ' عادات', go: 'habits' }); }
  return out;
}
function plStat(k) { if (!S.pl || !S.pl[k]) return null; const P = S.pl[k], a = plAuto(k).filter((x) => !P.hide[x.id]), c = P.items || []; return { d: a.filter((x) => x.done).length + c.filter((x) => x.done).length, n: a.length + c.length }; }
function plStrike(key) {                             // خط رصاص متعرّج يُرسم فوق النص؛ يتحرك مرة واحدة عند الشطب
  const r = (i) => { let h = 0; for (const ch of key + i) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return (h % 1000) / 1000; }, y = (i) => (9 + (r(i) - .5) * 4).toFixed(1);
  let d = 'M1 ' + y(0); for (let i = 1; i <= 6; i++) d += ' Q' + (i * 33 - 16) + ' ' + y(i + 10) + ' ' + (i * 33) + ' ' + y(i);
  const an = V.plNew === key && !RM ? ' anim' : '';
  return '<svg class="plk' + an + '" viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" pathLength="1"/><path class="b" d="' + d + '" pathLength="1" transform="translate(0 1.2)"/></svg>';
}
function tabDayPlan() {
  const off = Math.max(-6, Math.min(0, V.plOff || 0)), k = dkey(new Date(now() + off * 864e5)), today = !off, P = plDay(k), A = plAuto(k), st = plStat(k) || { d: 0, n: 0 };
  const dt = new Date(k + 'T12:00:00'), dn = DATA.dayNames[dt.getDay()] + ' ' + dt.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
  const row = (x, auto) => { const key = k + '_' + x.id, dis = !today || auto ? ' disabled' : '';
    return '<li class="plr' + (x.done ? ' done' : '') + (auto ? ' auto' : '') + '"><button class="plc0" data-act="plTog" data-v="' + esc(x.id) + '" aria-pressed="' + !!x.done + '"' + dis + ' aria-label="' + (x.done ? 'تم: ' : '') + esc(x.t) + '">' + (x.done ? I('check') : '') + '</button>'
      + '<span class="plt0"><span class="plx">' + esc(x.t) + (x.done ? plStrike(key) : '') + '</span>' + (auto ? '<button class="plsub" data-act="plGo" data-v="' + x.go + '"' + (today ? '' : ' disabled') + '>' + I(x.ic) + ' ' + esc(x.prog) + '</button>' : x.c ? '<span class="plsub from">من ' + (x.c > 1 ? 'قبل يومين' : 'أمس') + '</span>' : '') + '</span>'
      + (today ? '<button class="pldel" data-act="' + (auto ? 'plHide' : 'plDel') + '" data-v="' + esc(x.id) + '" aria-label="' + (auto ? 'إخفاء' : 'حذف') + ' ' + esc(x.t) + '">' + I('x') + '</button>' : '') + '</li>'; };
  const autos = A.filter((x) => !P.hide[x.id]), hid = A.length - autos.length, mine = P.items || [], all = st.n && st.d === st.n;
  const ideas = PL_IDEAS.filter((t) => !mine.some((x) => x.t === t)).slice(0, 4);
  return '<div class="row" style="justify-content:space-between"><h2>خطتي</h2></div>' + planSeg()
    + '<section class="card nbk"><div class="nbh"><button class="btn sm sec nbpr" data-act="plOff" data-v="-1"' + (off <= -6 ? ' disabled' : '') + ' aria-label="اليوم السابق">' + I('back') + '</button><div class="nbt"><small>' + (today ? 'تخطيط اليوم' : off === -1 ? 'أمس' : 'قبل ' + (-off) + ' أيام') + '</small><b>' + esc(dn) + '</b></div><button class="btn sm sec nbn" data-act="plOff" data-v="1"' + (today ? ' disabled' : '') + ' aria-label="اليوم التالي">' + I('back') + '</button></div>'
    + '<div class="nbp"><div class="nbm"><span>' + st.d + ' من ' + st.n + '</span><span class="nbtr"><i style="width:' + (st.n ? Math.round(st.d / st.n * 100) : 0) + '%"></i></span></div>'
    + (all ? '<p class="nbok">' + I('sparkle') + ' أنجزت كل ما خططت له ' + (today ? 'اليوم' : 'في هذا اليوم') + '.</p>' : '')
    + '<h3 class="nbs">من خطتك</h3><ul class="pll">' + autos.map((x) => row(x, 1)).join('') + '</ul>' + (hid && today ? '<button class="link nbre" data-act="plUnhide">أظهر الأهداف المخفية (' + hid + ')</button>' : '')
    + '<h3 class="nbs">أهدافي</h3><ul class="pll">' + mine.map((x) => row(x, 0)).join('') + '</ul>'
    + (today ? '<div class="nbin"><input id="plIn" class="inp" maxlength="80" placeholder="اكتب هدفاً لليوم…" aria-label="هدف جديد" autocomplete="off"><button class="btn sm" data-act="plAdd" aria-label="أضف">' + I('plus') + '</button></div>'
      + (ideas.length ? '<div class="nbid"><small class="dim">أفكار سريعة</small><div class="chips">' + ideas.map((t) => '<button class="chip" data-act="plIdea" data-v="' + esc(t) + '">' + I('plus') + ' ' + esc(t) + '</button>').join('') + '</div></div>' : '') : (!mine.length ? '<p class="dim nbe">لم تكتب أهدافاً في هذا اليوم.</p>' : ''))
    + '</div></section><p class="dim nbpv">' + I('lock') + ' ما تكتبه يبقى على جوالك. أخصائيك يرى نسبة إنجازك فقط.</p>';
}
function plCard() { if (!S.plan) return ''; const k = dkey(new Date(now())), st = plStat(k) || (plDay(k), plStat(k)); return '<button class="card plhm" data-act="plOpen"><span class="plhi">' + I('edit') + '</span><span class="plht"><b>تخطيط اليوم</b><span class="dim">' + (st.n ? st.d + ' من ' + st.n + ' أهداف' : 'اكتب أهداف يومك') + '</span></span>' + I('back') + '</button>'; }
function tabPlan() {
  if (S.pt === 'work' && S.work) return workView(); if (S.pt === 'shop') return shopView(); if (S.pt === 'day') return tabDayPlan();
  const hid = S.gate && (S.day !== TODAY || !gateOpen());
  const chips = DATA.dayNames.map((n, i) => { const [a, b] = itemsOfDay(i); return '<button class="' + (S.day === i ? 'on' : '') + (i === TODAY ? ' today' : '') + '" data-act="day" data-v="' + i + '"><b>' + esc(String(n).replace('ال', '')) + '</b><span>' + (S.gate && i !== TODAY ? '🔒' : b && i <= TODAY ? Math.round(a / b * 100) + '%' : '—') + '</span></button>'; }).join('');
  return '<div class="row" style="justify-content:space-between"><h2>خطتي</h2></div>' + planSeg()
    + '<div class="dim">من ' + esc(S.dname) + ' • ' + (S.pm && S.pm.sys === 'g' ? 'نظام الجرامات: السعرات حسب نوع كل يوم' : S.pm && S.pm.ready ? esc(S.pm.ready.name) + ' • متوسط ' + DATA.kcal + ' سعرة' : DATA.kcal + ' سعرة يومياً') + ' • الإصدار ' + S.pv + '</div>'
    + '<div class="daychips">' + chips + '</div>' + (hid ? '<section class="card stack gatec"><div class="gl">🔒</div><p class="mut">' + (S.day !== TODAY ? 'خطتك تظهر يوماً بيوم: يُفتح كل يوم في وقته بعد إرسال تسجيل اليوم السابق.' : 'أرسل تسجيل أمس من «اليوم» ليُفتح جدول اليوم.') + '</p></section>' : '') + (hid || S.day !== TODAY ? '' : waterRow()) + (hid ? '' : (dayPlan(S.day).type ? '<div class="banner info">' + I('dumbbell') + '<span><b>' + esc(dayPlan(S.day).type) + '</b> • ' + dayPlan(S.day).kcal + ' سعرة' + (dayPlan(S.day).p != null ? ' • بروتين ' + dayPlan(S.day).p + ' • كارب ' + dayPlan(S.day).c + ' • دهون ' + dayPlan(S.day).f + ' جم' : '') + '</span></div>' : '') + (S.day === TODAY ? '<button class="btn sm sec mtbtn" data-act="mtOpen">' + I('clock') + ' مواعيد وجباتي</button>' : '') + planMeals(S.day) + (S.day === TODAY && !(sheet && sheet.t === 'daylog') ? dayLogCard(TODAY) : '') + ((dayPlan(S.day).tips || []).length ? '<div class="banner info">' + I('sparkle') + '<span>' + dayPlan(S.day).tips.map(esc).join(' • ') + '</span></div>' : '')) + rqCard(false) + suppCard();
}
function tabPrefs() {
  const lv = foodsOf('love').length, no = foodsOf('no').length;
  return '<h2>تفضيلاتي</h2>' + sndCard() + '<div class="banner ok">' + I('sparkle') + '<span>ما تعلّمه «لا أحب» يُحذف من خطتك فوراً ويحل محله بديل من نفس المجموعة وبنفس الحصص، ويصل أخصائيك. وما تحبه يُفضَّل في خطتك القادمة.</span></div>'
    + '<div class="legend"><span><i class="dot" style="background:var(--mint)"></i>أحب ' + lv + '</span><span><i class="dot" style="background:var(--coral)"></i>لا أحب ' + no + '</span></div>'
    + foodGrid('prefCat', 'prefQ')
    + '<section class="card stack"><h3>صحتي</h3><p class="mut" style="font-size:14px">' + (S.p.cond.concat(S.p.allg).map(esc).join('، ') || 'لا حالات ولا حساسية') + '</p><button class="btn sm sec" data-act="healthReq">طلب تعديل الحالة الصحية</button><p class="dim">تغيير الحالة الصحية أو الحساسية يحتاج اعتماد أخصائيك قبل أن يغيّر خطتك.</p>'
    + (S.pending.length ? '<div class="banner warn">' + I('clock') + '<span>بانتظار الأخصائي: ' + S.pending.map(esc).join('، ') + '</span></div>' : '') + '</section>';
}
function applyThemeIcons(t) {                         // أيقونة التطبيق وبيانه تتبع الثيم: التثبيت التالي (وتحديث أندرويد لاحقاً) يأخذ أيقونة ثيمك
  const sf = t === 'rose' || t === 'pulse' || t === 'firoz' ? '-' + t : '', set = (sel, h) => { const e = document.querySelector(sel); if (e) e.setAttribute('href', h); };
  set('link[rel=manifest]', '/manifest.webmanifest' + (sf ? '?t=' + t : '')); set('link[rel=apple-touch-icon]', '/apple-180' + sf + '.png'); set('link[rel=icon]', '/icon-192' + sf + '.png');
}
function themeCard() {
  const cur = window.HxTheme ? HxTheme.get() : 'classic', T = [['classic', 'الحالي'], ['sun', 'إشراق'], ['rose', 'وردة'], ['pulse', 'نبض'], ['sadu', 'سدو']];
  return '<section class="card stack"><h3>' + I('sparkle') + ' مظهر التطبيق</h3><div class="hx-themes" role="radiogroup" aria-label="مظهر التطبيق">'
    + T.map((t) => '<button class="hx-th" role="radio" aria-checked="' + (cur === t[0]) + '" data-act="theme" data-v="' + t[0] + '"><span class="hx-pv" data-theme="' + t[0] + '" aria-hidden="true"><i class="h"></i><i class="k"><b></b></i><i class="k s"></i><i class="c"></i></span><span class="hx-tl">' + t[1] + (cur === t[0] ? ' ✓' : '') + '</span></button>').join('')
    + '</div><p class="dim">خطتك وبياناتك لا تتغير، يتغير الشكل فقط. يُحفظ على هذا الجوال. أيقونة التطبيق تتبع الثيم أيضاً: عند التثبيت تُؤخذ أيقونة ثيمك الحالي (أندرويد يحدّثها لاحقاً من تلقاء نفسه، وآيفون يحتاج حذف الأيقونة وإعادة إضافتها).</p></section>';
}

// ================= 0.63: «ملفي الصحي» — تبويب يجمع الوزن والقياسات وInBody والفحوصات وصور التحول (تُشفَّر وتصل الأخصائي إن فعّل العميل الإرسال)
const HF_M = [['waist', 'الخصر'], ['chest', 'الصدر'], ['hips', 'الأرداف'], ['arm', 'الذراع'], ['thigh', 'الفخذ']];
const HF_I = [['w', 'الوزن', 'كجم', 20, 400], ['fat', 'نسبة الدهون', '%', 2, 70], ['mus', 'الكتلة العضلية', 'كجم', 5, 150], ['water', 'الماء في الجسم', '%', 20, 80], ['visc', 'الدهون الحشوية', 'مستوى', 1, 40], ['bmr', 'معدل الحرق BMR', 'سعرة', 600, 6000]];
const HF_L = [['سكر صائم', 'mg/dL'], ['سكر تراكمي HbA1c', '%'], ['كوليسترول كلي', 'mg/dL'], ['LDL', 'mg/dL'], ['HDL', 'mg/dL'], ['ثلاثيات', 'mg/dL'], ['فيتامين د', 'ng/mL'], ['فيتامين ب12', 'pg/mL'], ['فيريتين', 'ng/mL'], ['TSH', 'mIU/L'], ['كرياتينين', 'mg/dL'], ['ALT', 'U/L']];
const hfD = (ts) => new Date(ts).toLocaleDateString('ar', { day: 'numeric', month: 'short' });
const hfN = (x) => String(Math.round(+x * 10) / 10);
function hfDelta(a, b) { if (a == null || b == null) return ''; const d = Math.round((a - b) * 10) / 10; return d ? '<span class="dim">' + (d > 0 ? '↑ ' : '↓ ') + Math.abs(d) + '</span>' : ''; }
function tabFile() {
  const p = S.p, W = (S.weights || []).slice().sort((a, b) => a[0] - b[0]), lw = W.length ? W[W.length - 1][1] : null, h = +numOnly(String(p.height || '')) || 0;
  const bmi = lw && h > 100 ? Math.round(lw / Math.pow(h / 100, 2) * 10) / 10 : null, M = S.meas || [], mi = M[M.length - 1] || {}, I1 = (S.inb || [])[(S.inb || []).length - 1] || {}, Lb = S.labs || [];
  const tile = (v, l) => '<div class="st"><b>' + (v == null || v === '' ? '—' : v) + '</b><small>' + l + '</small></div>';
  const unsent = [].concat(M, S.inb || [], Lb).filter((x) => x.s === 0).length;
  const sec = (ic, t, b, act, lab) => '<section class="card stack hfs"><div class="row" style="justify-content:space-between"><h3>' + ic + ' ' + t + '</h3><button class="btn sm sec" data-act="' + act + '">' + I('plus') + ' ' + lab + '</button></div>' + b + '</section>';
  const wl = chkByDate().slice(-5).reverse().map((c, i, a) => i > 3 ? '' : '<div class="hpr"><span>' + hfD(c.ts) + '</span><b>' + c.w + ' كجم</b>' + wDelta(c.w, a[i + 1] && a[i + 1].w) + '<span class="dim">' + (c.waist ? 'خصر ' + c.waist : '') + '</span></div>').join('');
  const mrows = HF_M.map((m) => { const arr = M.filter((x) => x[m[0]] != null), a = arr[arr.length - 1], b = arr[arr.length - 2]; return a ? '<div class="hpr"><span>' + m[1] + '</span><b>' + hfN(a[m[0]]) + ' سم</b>' + hfDelta(a[m[0]], b && b[m[0]]) + '<span class="dim">' + hfD(a.ts) + '</span></div>' : ''; }).join('');
  const inb = (S.inb || []).slice(-1)[0], prev = (S.inb || []).slice(-2, -1)[0];
  const irows = inb ? '<div class="stats3">' + HF_I.filter((f) => inb[f[0]] != null).slice(0, 6).map((f) => '<div class="st"><b>' + hfN(inb[f[0]]) + '</b><small>' + f[1] + ' (' + f[2] + ')</small>' + hfDelta(inb[f[0]], prev && prev[f[0]]) + '</div>').join('') + '</div><p class="dim">آخر قياس: ' + hfD(inb.ts) + '</p>' : '<p class="dim">سجّل نتيجة جهاز InBody لتتابع الدهون والعضل والماء.</p>';
  const names = []; Lb.forEach((l) => { if (!names.includes(l.n)) names.push(l.n); });
  const lrows = names.length ? names.map((n) => { const arr = Lb.filter((l) => l.n === n).sort((a, b) => a.ts - b.ts), a = arr[arr.length - 1], b = arr[arr.length - 2]; return '<div class="hpr"><span>' + esc(n) + '</span><b>' + hfN(a.v) + ' ' + esc(a.u || '') + '</b>' + hfDelta(a.v, b && b.v) + '<span class="dim">' + hfD(a.ts) + '</span></div>'; }).join('') : '<p class="dim">سجّل نتائج فحوصاتك (السكر، الدهون، الفيتامينات…) لتجمعها في مكان واحد.</p>';
  const bd = S.bodies || [], pics = bd.length ? '<div class="row hfph"><figure><img alt="" src="' + bd[0].th + '"><figcaption>البداية • ' + hfD(bd[0].ts) + '</figcaption></figure>' + (bd.length > 1 ? '<figure><img alt="" src="' + bd[bd.length - 1].th + '"><figcaption>الآن • ' + hfD(bd[bd.length - 1].ts) + '</figcaption></figure>' : '') + '</div>' : '<p class="dim">صورة «قبل» الآن تقارنها بعد أسابيع بالفرق الذي لا يظهر في الميزان.</p>';
  return '<div class="row" style="justify-content:space-between"><h2>ملفي الصحي</h2></div>' + subCard(false)
    + '<section class="card stack"><div class="stats3">' + tile(lw != null ? hfN(lw) : null, 'الوزن (كجم)') + tile(bmi, 'مؤشر الكتلة') + tile(mi.waist != null ? hfN(mi.waist) : ((S.checks || []).slice(-1)[0] || {}).waist, 'الخصر (سم)') + '</div><div class="stats3">' + tile(I1.fat != null ? hfN(I1.fat) + '%' : null, 'دهون InBody') + tile(I1.mus != null ? hfN(I1.mus) : null, 'عضل (كجم)') + tile(Lb.length || null, 'فحوصات') + '</div>'
    + '<label class="whrow"><span>أرسل قياساتي ونتائجي الجديدة لأخصائيي تلقائياً</span><input type="checkbox" data-act="hfTog"' + (S.hfSend === 0 ? '' : ' checked') + '></label>'
    + (unsent ? '<button class="btn sm sec" data-act="hfSendAll">أرسل ' + unsent + ' محفوظة على جوالي فقط</button>' : '') + '<p class="dim">بيانات صحية حساسة: تُشفَّر على جوالك ولا يقرؤها إلا أخصائيك. لا تفسير طبي هنا، وأخصائيك هو من يقرأ نتائجك.</p></section>'
    + sec('⚖', 'الوزن', (wl || '<p class="dim">قياسك الأسبوعي يظهر هنا.</p>') + '<p class="dim">المنحنى الكامل في «تقدّمي».</p>', 'wkGo', 'قياس الأسبوع')
    + sec('📏', 'قياسات الجسم', mrows || '<p class="dim">الخصر والصدر والأرداف والذراع والفخذ، كل أسبوعين مثلاً.</p>', 'hfNew" data-v="meas', 'قياس جديد')
    + sec('🧬', 'InBody', irows + '<div class="row hfatt"><button class="btn sm sec" data-act="attInb">' + I('camera') + ' ارفع صورة ورقة InBody</button></div>', 'hfNew" data-v="inb', 'نتيجة جديدة')      // 2.74: الصور في أقسامها (كانت في قياس الوزن)
    + sec('🔬', 'الفحوصات', lrows + '<div class="row hfatt"><button class="btn sm sec" data-act="' + (window.HXD ? 'labAtt' : 'attLabImg') + '">' + I('camera') + ' ارفع صورة تحليل</button></div>', 'hfNew" data-v="lab', 'فحص جديد')
    + sec('📸', 'صور التحول', pics, 'bdGo', 'صورة تقدم');
}
function scrHF() {
  const x = V.hf, k = x.k, d = x.d, fld = (id, lab, ph, v) => '<div class="field"><label for="' + id + '">' + lab + '</label><input class="inp" id="' + id + '" inputmode="decimal" data-numf="1" placeholder="' + ph + '" value="' + esc(v == null ? '' : v) + '"></div>';
  const T = { meas: ['📏 قياسات الجسم', 'قِس بشريط القياس، واقفاً بعد الزفير، وبنفس المكان كل مرة. اترك ما لا تريد تسجيله فارغاً.'], inb: ['🧬 نتيجة InBody', 'انقل الأرقام من ورقة الجهاز. اترك فارغاً ما لا يظهر لك.'], lab: ['🔬 فحص جديد', 'سجّل النتيجة كما هي في تقرير المختبر. لا نفسّرها هنا.'] }[k];
  let body = '';
  if (k === 'meas') body = HF_M.map((m) => fld('hf_' + m[0], m[1] + ' (سم)', 'مثال: 92', d[m[0]])).join('');
  else if (k === 'inb') body = HF_I.map((f) => fld('hf_' + f[0], f[1] + ' (' + f[2] + ')', '', d[f[0]])).join('');
  else body = '<div class="field"><label for="hf_n">الفحص</label><select class="inp" id="hf_n">' + HF_L.map((l) => '<option' + (d.n === l[0] ? ' selected' : '') + '>' + l[0] + '</option>').join('') + '<option' + (d.n === 'غير ذلك' ? ' selected' : '') + '>غير ذلك</option></select></div>'
    + (d.n === 'غير ذلك' ? '<div class="field"><label for="hf_cn">اسم الفحص</label><input class="inp" id="hf_cn" maxlength="40" value="' + esc(d.cn || '') + '"></div>' : '') + fld('hf_v', 'النتيجة', 'مثال: 95', d.v) + '<div class="field"><label for="hf_u">الوحدة</label><input class="inp" id="hf_u" maxlength="14" dir="ltr" value="' + esc(d.u != null ? d.u : ((HF_L.find((l) => l[0] === (d.n || HF_L[0][0])) || [])[1] || '')) + '"></div><div class="field"><label for="hf_d">تاريخ الفحص</label><input class="inp" id="hf_d" type="date" value="' + esc(d.d || dkey(new Date())) + '"></div>';
  return '<div class="scr"><div class="scroll"><div class="stack"><div class="row" style="justify-content:space-between"><h2>' + T[0] + '</h2><button class="btn sm sec" data-act="hfX">إغلاق</button></div><div class="banner info">' + I('lock') + '<span>' + T[1] + '</span></div>' + body + '</div></div><div class="foot"><button class="btn" data-act="hfSave">حفظ' + (S.hfSend === 0 ? '' : ' وإرسال لأخصائيك') + '</button></div></div>';
}
function hfSend(kind, x) { send(Object.assign({ t: kind }, x)); x.s = 1; }
function hfCollect() {
  const x = V.hf, k = x.k, g = (id) => { const e = $('#hf_' + id); return e ? e.value : ''; }, num = (id, lo, hi) => { const v = parseFloat(numOnly(g(id))); return v >= lo && v <= hi ? Math.round(v * 10) / 10 : null; };
  if (k === 'meas') { const o = { ts: now() }; HF_M.forEach((m) => { const v = num(m[0], 15, 300); if (v != null) o[m[0]] = v; }); return Object.keys(o).length > 1 ? o : null; }
  if (k === 'inb') { const o = { ts: now() }; HF_I.forEach((f) => { const v = num(f[0], f[3], f[4]); if (v != null) o[f[0]] = v; }); return Object.keys(o).length > 1 ? o : null; }
  const n = g('n') === 'غير ذلك' ? String(g('cn')).trim().slice(0, 40) : g('n'), v = parseFloat(numOnly(g('v'))), dt = g('d') || dkey(new Date()); if (!n || !(v > -1e6 && v < 1e6) || isNaN(v)) return null;
  return { id: pid(), ts: new Date(dt + 'T12:00').getTime() || now(), n, v: Math.round(v * 100) / 100, u: String(g('u')).trim().slice(0, 14) };
}
function tabProgress() {
  const W = S.weights.slice().sort((a, b) => a[0] - b[0]).slice(-10);
  let chart = '<div class="empty sm">' + emptyArt('weight') + '<h3>ابدأ منحنى وزنك</h3><p class="dim">سجّل وزنك أسبوعياً ليظهر منحناك هنا.</p></div>', diff = 0;
  if (W.length) {
    const ys = W.map((w) => w[1]), mn = Math.floor(Math.min(...ys) - .5), mx = Math.ceil(Math.max(...ys) + .5);
    const X = (i) => W.length === 1 ? 165 : 34 + i * (300 - 44) / (W.length - 1), Y = (v) => 10 + (mx - v) / (mx - mn) * 120;
    const ticks = [mn, (mn + mx) / 2, mx].map((v) => '<text x="0" y="' + (Y(v) + 4) + '">' + v.toFixed(1) + '</text><line x1="30" x2="300" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="rgba(255,255,255,.08)"/>').join('');
    const lbl = W.map((w, i) => (W.length > 6 && i % 2 && i !== W.length - 1) ? '' : '<text x="' + X(i) + '" y="150" text-anchor="middle">' + new Date(w[0]).toLocaleDateString('ar', { day: 'numeric', month: 'short' }) + '</text>').join('');
    const dots = W.map((w, i) => '<circle cx="' + X(i) + '" cy="' + Y(w[1]) + '" r="' + (i === W.length - 1 ? 5 : 3.5) + '" fill="' + (i === W.length - 1 ? '#6fe3a9' : '#9dbbff') + '"/>').join('');
    diff = +(ys[ys.length - 1] - ys[0]).toFixed(1);
    chart = '<svg class="chart" viewBox="0 0 310 160" role="img" aria-label="منحنى الوزن">' + ticks + '<polyline points="' + W.map((w, i) => X(i) + ',' + Y(w[1])).join(' ') + '" fill="none" stroke="#9dbbff" stroke-width="2.5" stroke-linejoin="round"/>' + dots + lbl + '</svg>';
  }
  const bars = [6, 5, 4, 3, 2, 1, 0].map((back) => { const dt = new Date(now() - back * 86400000), n = DATA.dayNames[dt.getDay()] || '', v = adhBack(back); return '<div><b>' + (v == null ? '' : Math.round(v * 100)) + '</b><i class="' + (v == null ? 'na' : v < .6 ? 'lo' : '') + '" style="height:' + (v == null ? 6 : Math.max(6, v * 80)) + 'px"></i><small>' + esc(String(n).replace('ال', '').slice(0, 3)) + '</small></div>'; }).join('');
  const sw = stepsWeek();
  return hpTop() + (sw.nd ? '<section class="card stack"><h3>👣 خطواتي آخر 7 أيام</h3><div class="stats3"><div class="st"><b>' + sw.tot.toLocaleString('ar') + '</b><small>خطوة</small></div><div class="st"><b>' + sw.avg.toLocaleString('ar') + '</b><small>متوسط يومي</small></div><div class="st"><b>' + sw.nd + '</b><small>أيام مسجّلة</small></div></div><p class="dim">سجّلها من «تسجيل اليوم» كما يعرضها عدّاد جوالك أو ساعتك.</p></section>' : '') + ptsCard() + '<h2>تقدّمي</h2><section class="card stack"><div class="row" style="justify-content:space-between"><h3>الوزن</h3><span class="dim">' + (W.length > 1 ? (diff <= 0 ? diff + ' كجم منذ البداية' : '+' + diff + ' كجم') : '') + '</span></div>' + chart
    + '<div class="row"><input class="inp" id="wIn" type="text" data-numf="1" autocomplete="off" inputmode="decimal" placeholder="وزن اليوم (كجم)" style="flex:1"><button class="btn sm" data-act="weigh">' + I('scale') + ' سجّل</button></div></section>'
    + '<section class="card stack"><div class="row" style="justify-content:space-between"><h3>الالتزام آخر 7 أيام</h3><span class="dim">% من الأصناف</span></div><div class="wk adhwk">' + bars + '</div></section>'
    + '<section class="card achcard"><div class="row" style="justify-content:space-between"><h3>🏅 إنجازاتي</h3><span class="dim">' + (S.ach || []).length + ' شهادة</span></div><button class="btn sm" data-act="achs">' + I('sparkle') + ' عرض إنجازاتي وشهاداتي</button></section>' + habitsProgress();
}

// ---------- التثقيف: منشورات أخصائيك (ومنشورات عامة لمستخدمي «زنها» توافق عليها الإدارة) — إعجاب وتعليق
// محتوى عام يُجلب من المحطة بلا تشفير؛ لا يُحفظ على الجوال إلا رقم آخر منشور رأيته (لشارة «جديد»).
const FD = { posts: [], more: false, busy: false, err: '', at: 0, top: 0, play: {}, cm: {} };
const fdNew = () => Math.max(0, FD.posts.filter((x) => x.id > (S.feedSeen || 0)).length);
async function fdLoad(more) {
  if (!S || !S.cid || FD.busy) return; FD.busy = true;
  try {
    const last = FD.posts.length ? FD.posts[FD.posts.length - 1].id : 0, j = await api('GET', '/v1/feed' + (more && last ? '?before=' + last : ''));
    FD.posts = more ? FD.posts.concat(j.posts) : j.posts; FD.more = j.more; FD.err = ''; FD.errNet = false; FD.at = now();
    if (S.feedSeen == null) S.feedSeen = FD.posts.length ? FD.posts[0].id : 0;       // أول مرة: لا شارة لما نُشر قبل انضمامك
  } catch (e) { FD.err = e.net ? 'لا اتصال بالإنترنت' : e.message; FD.errNet = !!e.net; if (e.net) V.online = false; }
  finally { FD.busy = false; }
}
function fdSeen() { if (S.tab === 'feed' && FD.posts.length && FD.posts[0].id > (S.feedSeen || 0)) { S.feedSeen = FD.posts[0].id; save(); } }
const ago = (t) => { const s = Math.max(0, Math.floor(now() / 1000 - t)); return s < 60 ? 'الآن' : s < 3600 ? 'منذ ' + Math.floor(s / 60) + ' د' : s < 86400 ? 'منذ ' + Math.floor(s / 3600) + ' س' : s < 7 * 86400 ? 'منذ ' + Math.floor(s / 86400) + ' يوم' : new Date(t * 1000).toLocaleDateString('ar', { day: 'numeric', month: 'short' }); };
function ytId(u) { const m = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/.exec(String(u || '')); return m ? m[1] : ''; }
function fdMedia(x) {
  const im = x.media.filter((m) => m.t === 'i'), vd = x.media.filter((m) => m.t === 'v'), reel = x.kind === 'reel' || /\/shorts\//.test(x.link || '');
  let h = im.length ? '<div class="pimgs n' + Math.min(im.length, 4) + '">' + im.slice(0, 4).map((m) => '<img src="/m/' + m.key + '" alt="" loading="lazy"' + (m.w && m.h ? ' width="' + m.w + '" height="' + m.h + '"' : '') + '>').join('') + '</div>' : '';
  h += vd.map((m) => '<video class="pvid' + (reel ? ' reel' : '') + '" data-keep="v' + m.key + '" src="/m/' + m.key + '" controls playsinline preload="metadata"></video>').join('');
  const y = ytId(x.link);
  if (y) h += FD.play[x.id] ? '<div class="pyt' + (reel ? ' reel' : '') + '"><iframe src="https://www.youtube-nocookie.com/embed/' + y + '?autoplay=1&playsinline=1&rel=0" title="فيديو" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>'
    : '<button class="pyt ph' + (reel ? ' reel' : '') + '" data-act="fdPlay" data-v="' + x.id + '"><span>' + I('play') + '</span><b>تشغيل الفيديو</b></button>';
  return h;
}
function fdCard(x) {
  return '<article class="card post" data-pid="' + x.id + '"><div class="phd"><span class="pav">' + esc(String(x.author || 'أ').trim().charAt(0)) + '</span><div><b>' + esc(x.author || 'أخصائي التغذية') + '</b><small>' + ago(x.at) + ' • ' + (x.mine ? 'من أخصائيك' : 'منشور عام') + '</small></div>' + (x.kind === 'tip' ? '<span class="ptag">💡 نصيحة</span>' : '') + '</div>'
    + (x.title ? '<h3 class="pt">' + esc(x.title) + '</h3>' : '') + (x.body ? '<p class="pb">' + esc(x.body) + '</p>' : '') + fdMedia(x)
    + '<div class="pf"><button class="' + (x.liked ? 'on' : '') + '" data-act="fdLike" data-v="' + x.id + '" aria-pressed="' + x.liked + '">' + I('heart') + '<span>' + (x.likes || '') + '</span> أعجبني</button><button data-act="fdCm" data-v="' + x.id + '">' + I('msg') + '<span>' + (x.comments || '') + '</span> تعليق</button></div></article>';
}
function tabFeed() {
  fdSeen();
  return '<div class="row" style="justify-content:space-between"><h2>تثقيف</h2><button class="btn sm sec" data-act="fdRefresh">' + I('reset') + ' تحديث</button></div><div class="dim">نصائح ومواضيع وفيديوهات من ' + esc(S.dname) + ' ومن أخصائيي «زنها»</div>'
    + (FD.err && !(FD.errNet && !V.online) ? '<div class="banner warn">' + I('alert') + '<span>' + esc(FD.err) + '</span></div>' : '')
    + (FD.posts.length ? FD.posts.map(fdCard).join('') + (FD.more ? '<button class="btn sec" data-act="fdMore">' + (FD.busy ? 'جارٍ التحميل…' : 'المزيد') + '</button>' : '')
      : '<div class="empty">' + emptyArt('news') + '<h3>' + (FD.at ? 'لا منشورات بعد' : 'جارٍ التحميل…') + '</h3><p class="dim">' + (FD.at ? 'ما ينشره أخصائيك من نصائح ومواضيع وفيديوهات يظهر هنا، وتستطيع الإعجاب به والتعليق عليه.' : '') + '</p></div>');
}
function cmSheet() {
  const c = FD.cm[sheet.pid], x = FD.posts.find((p) => p.id === sheet.pid) || {}, me = String(S.p.name || '').trim().split(/\s+/)[0] || 'مراجع';
  return '<p class="dim">' + esc(x.title || String(x.body || '').slice(0, 80)) + '</p>' + (!c ? '<div class="spin"></div>' : c.err ? '<p class="err">' + esc(c.err) + '</p>'
    : (c.list.length ? '<div class="cms">' + c.list.map((m) => '<div class="cm' + (m.dr ? ' dr' : '') + '"><b>' + esc(m.name) + (m.dr ? ' <span class="ptag">أخصائي</span>' : '') + '</b><p>' + esc(m.body) + '</p><small>' + ago(m.at) + (m.del ? ' • <button class="lnk" data-act="fdCmDel" data-v="' + m.id + '">حذف</button>' : '') + '</small></div>').join('') + '</div>' : '<p class="dim">لا تعليقات بعد. كن أول من يعلّق.</p>'))
    + '<textarea class="inp" id="cmIn" maxlength="1000" placeholder="اكتب تعليقاً أو سؤالاً…"></textarea><label class="chk"><input type="checkbox" id="cmAnon"' + (S.fdAnon ? ' checked' : '') + '> علّق باسم «مراجع» بدل اسمك</label><button class="btn" data-act="fdCmSend">' + I('send') + ' نشر التعليق</button>'
    + '<p class="dim">التعليق يراه من يرى المنشور' + (x.mine ? ' (مراجعو أخصائيك)' : ' (مستخدمو «زنها»)') + ' باسم «' + esc(S.fdAnon ? 'مراجع' : me) + '». لا تكتب بيانات صحية خاصة؛ اسأل أخصائيك عنها في «راسل الأخصائي».</p>';
}
async function fdComments(pid) { try { const j = await api('GET', '/v1/posts/' + pid + '/comments'); FD.cm[pid] = { list: j.comments }; } catch (e) { FD.cm[pid] = { list: [], err: e.net ? 'لا اتصال بالإنترنت' : e.message }; } if (sheet && sheet.t === 'cm' && sheet.pid === pid) render(); }
// ---------- صور الوجبات: تُضغط على الجوال (حوالي 100 كيلوبايت) وتُشفَّر لأخصائيك فقط؛ يبقى هنا مصغّر صغير، ويصل تعليقه عليها
function shrink(file, dims) {
  return new Promise((res, rej) => {
    const im = new Image(), fr = new FileReader();           // data: لا blob: (سياسة أمان الصفحة تسمح بـ data: للصور فقط)
    im.onload = () => { const out = dims.map(([mx, q]) => { const k = Math.min(1, mx / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', q); }); res(out); };
    im.onerror = () => rej(new Error('تعذّر فتح الصورة')); fr.onload = () => { im.src = fr.result; }; fr.onerror = () => rej(new Error('تعذّر قراءة الصورة')); fr.readAsDataURL(file);
  });
}
// 2.07 «🔬 فحص طبي»: صورة أو PDF تُشفَّر على الجوال (HXD) وتصل لأخصائيك وحده؛ وقراءته (الذكية) قرار أخصائيك وحده في «زنها Pro»، مثل صورة الأدوية
function labPick() { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,application/pdf'; inp.style.display = 'none'; document.body.appendChild(inp); inp.onchange = () => { labSend(inp.files && inp.files[0]); inp.remove(); }; inp.click(); }
async function labSend(file) {
  if (!file || !window.HXD) return;
  const pdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || ''); if (!pdf && !/^image\//.test(file.type)) { toast('أرسل صورة أو ملف PDF فقط'); return; }
  if (pdf && file.size > HXD.MAX) { toast('الملف أكبر من 4 ميجابايت'); return; }
  toast('جارٍ تشفير الفحص وإرساله…');
  try {
    let blob = pdf ? new Blob([await file.arrayBuffer()], { type: 'application/pdf' }) : null;
    if (!pdf) { const [a] = await shrink(file, [[2200, 0.85]]), bin = atob(a.split(',')[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); blob = new Blob([u8], { type: 'image/jpeg' }); }
    const doc = await HXD.upload(blob, pdf ? (file.name || 'فحص.pdf') : 'فحص.jpg', (p, o) => api('POST', p, o)), ts = now(), m = { from: 'c', t: '🔬 فحص طبي', ts, doc };
    S.msgs.push(m); S.msgs = S.msgs.slice(-300); save(); await send({ t: 'msg', text: m.t, doc, lab: 1, ts }); toast('✓ وصل الفحص لأخصائيك'); render();
  } catch (e) { toast(e.message || 'تعذّر إرسال الفحص'); }
}
// 1.86 «💊 صوّر أدويتك»: صورة واحدة لكل العلب تُشفَّر لأخصائيك وحده (يحلّلها هو في «زنها Pro»)؛ لا يظهر هنا أي تحليل
async function medTake(file) {
  if (!file) return; toast('جارٍ تجهيز الصورة…');
  try {
    const [a, b, c] = await shrink(file, [[1280, 0.8], [1100, 0.7], [900, 0.6]]), img = [a, b, c].find((x) => x.length < 280000) || c;
    const id = 'm' + now().toString(36) + Math.random().toString(36).slice(2, 5), ts = now();
    S.msgs.push({ from: 'c', t: '💊 أرسلتُ صورة أدويتي لأخصائيك', ts }); S.msgs = S.msgs.slice(-300); save();
    send({ t: 'medph', id, img: img.split(',')[1], ts }); toast('✓ وصلت صورة أدويتك لأخصائيك'); render();
  } catch (e) { toast(e.message); }
}
// 2.19 (طلب المالك): «＋» في شات أخصائيك يفتح لوحة إرفاق بأيقونات ملوّنة في دوائر. كل عنصر يستعمل نوع رسالة موجوداً أصلاً (لا تغيير في المحطة):
// الصور/الكاميرا → ملف مشفّر HXD (pic)، التحليل → «🔬 فحص طبي» (labPick)، الدواء → medph، InBody → wkimg(inb). لإضافة خيار لاحقاً: سطر في ATT وحالة في act
const ATT_I = {
  gal: '<rect x="7" y="2.5" width="14.5" height="12" rx="2.6" fill-opacity=".55"/><rect x="2.5" y="7" width="15" height="13.5" rx="2.6"/><circle class="k" cx="7.6" cy="11.6" r="1.7"/><path class="k" d="M4.6 18.6 9 14.3l2.4 2.3 2.3-2.2 2.6 2.6v1.6Z"/>',
  cam: '<path d="M8.6 4.5h6.8l1.6 2.3H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.8a2 2 0 0 1 2-2h3Z"/><circle class="k" cx="12" cy="13.2" r="4.4"/><circle cx="12" cy="13.2" r="2.8"/><circle class="k" cx="18.5" cy="9.7" r="1"/>',
  lab: '<path d="M9 2.5h6v1.9h-1.1v4.8l5.4 9.2A2.4 2.4 0 0 1 17.2 22H6.8a2.4 2.4 0 0 1-2.1-3.6L10.1 9.2V4.4H9Z"/><path class="k" d="M7.6 15.5h8.8l1.5 2.6a1 1 0 0 1-.9 1.5H7a1 1 0 0 1-.9-1.5Z"/>',
  pill: '<rect x="2.6" y="8" width="18.8" height="8" rx="4" transform="rotate(-45 12 12)"/><path class="ks" d="m8.8 8.8 6.4 6.4"/>',
  inb: '<circle cx="12" cy="4.6" r="2.6"/><path d="M8.2 8.6h7.6a1.8 1.8 0 0 1 1.8 1.8v5.2a1.2 1.2 0 0 1-2.4 0V12h-.6v9.2a1.4 1.4 0 0 1-2.8 0V16.4h-.6v4.8a1.4 1.4 0 0 1-2.8 0V12h-.6v3.6a1.2 1.2 0 0 1-2.4 0v-5.2a1.8 1.8 0 0 1 1.8-1.8Z"/><path class="ks" d="M9 13.2h6"/>',
  scale: '<rect x="3" y="3" width="18" height="18" rx="4.6"/><path class="k" d="M7.2 10.2a6.6 6.6 0 0 1 9.6 0l-2.3 2.4a3.4 3.4 0 0 1-5 0Z"/><circle class="k" cx="9" cy="17.2" r="1.1"/><circle class="k" cx="15" cy="17.2" r="1.1"/>',
  meal: '<circle cx="12" cy="12" r="9.5"/><circle class="k" cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="4.2"/>',
  doc: '<path d="M6 2.5h7.5l5.5 5.5v12a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V4A1.5 1.5 0 0 1 6 2.5Z"/><path class="k" d="M13.5 2.5V7a1 1 0 0 0 1 1H19Z" fill-opacity=".45"/>',
  tape: '<path d="M3 12a8 8 0 0 1 8-8h0a8 8 0 0 1 0 16H3Z"/><circle class="k" cx="11" cy="12" r="3.2"/><path d="M11 20h10v-4.5H15"/><path class="ks" d="M17 20v-2M19.5 20v-2"/>'
};
const ATT = [
  { k: 'gal', n: 'الصور', act: 'attGal', c: '#6AA6FF' },
  { k: 'cam', n: 'الكاميرا', act: 'attCam', c: '#EEF1F7' },
  { k: 'meal', n: 'صورة وجبة', act: 'attMeal', c: '#FF9F5A', ok: () => !!S.plan },
  { k: 'lab', n: 'صورة تحليل', act: 'labAtt', c: '#FF6B78', ok: () => !!window.HXD },
  { k: 'pill', n: 'دواء', act: 'medph', c: '#5ED6A0' },
  { k: 'doc', n: 'مستند', act: 'attDoc', c: '#5AA9F0', ok: () => !!window.HXD },
  { k: 'inb', n: 'InBody', act: 'attInb', c: '#F6C453' },
  { k: 'tape', n: 'قياسات', act: 'attMeas', c: '#4FD1C5' },
  { k: 'scale', n: 'الوزن الأسبوعي', act: 'wkGo', c: '#C792F5' }
];
function attSheet() {
  if (sheet.k === 'meal') { const sl = (S.plan && dayPlan(TODAY).slots) || []; return '<p class="dim">صورة أي وجبة من خطة اليوم؟ تصل لأخصائيك وتظهر تحت الوجبة نفسها.</p><div class="attml">' + sl.map((x, i) => '<button class="btn sec full" data-act="attMealGo" data-v="' + i + '">' + esc(x.name || ('وجبة ' + (i + 1))) + (x.time ? ' <small class="dim">' + esc(hm12(x.time)) + '</small>' : '') + '</button>').join('') + '</div><button class="link" data-act="attOpen">' + I('back') + ' رجوع</button>'; }
  return '<div class="attg" role="menu">' + ATT.filter((x) => !x.ok || x.ok()).map((x) => '<button class="atti" role="menuitem" data-act="' + x.act + '"><span class="attc"><svg viewBox="0 0 24 24" aria-hidden="true" style="color:' + x.c + '">' + ATT_I[x.k] + '</svg></span><b>' + esc(x.n) + '</b></button>').join('') + '</div><p class="dim attn">' + I('lock') + ' كل ما ترسله مشفّر ويصل لأخصائيك وحده.</p>';
}
function attFile(cam, cb, accept) { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept || 'image/*'; if (cam) inp.setAttribute('capture', 'environment'); inp.style.display = 'none'; document.body.appendChild(inp); inp.onchange = () => { const f = inp.files && inp.files[0]; inp.remove(); if (f) cb(f); }; inp.click(); }
async function picSend(file) {
  if (!file || !window.HXD) return; if (!/^image\//.test(file.type)) { toast('اختر صورة فقط'); return; }
  toast('جارٍ تشفير الصورة وإرسالها…');
  try {
    const [a] = await shrink(file, [[2000, 0.82]]), bin = atob(a.split(',')[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const doc = await HXD.upload(new Blob([u8], { type: 'image/jpeg' }), 'صورة.jpg', (p, o) => api('POST', p, o)), ts = now(), m = { from: 'c', t: '📷 صورة', ts, doc, pic: 1 };
    S.msgs.push(m); S.msgs = S.msgs.slice(-300); save(); await send({ t: 'msg', text: m.t, doc, pic: 1, ts }); toast('وصلت الصورة لأخصائيك'); render();
  } catch (e) { toast(e.message || 'تعذّر إرسال الصورة'); }
}
async function docSend(file) {          // 2.20 مستند (تقرير طبيب، روشتة…): صورة أو PDF مشفّر، بلا «اقرأ الفحص»
  if (!file || !window.HXD) return;
  const pdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || ''); if (!pdf && !/^image\//.test(file.type)) { toast('أرسل صورة أو ملف PDF فقط'); return; }
  if (pdf && file.size > HXD.MAX) { toast('الملف أكبر من 4 ميجابايت'); return; }
  toast('جارٍ تشفير المستند وإرساله…');
  try {
    let blob = pdf ? new Blob([await file.arrayBuffer()], { type: 'application/pdf' }) : null;
    if (!pdf) { const [a] = await shrink(file, [[2200, 0.85]]), bin = atob(a.split(',')[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); blob = new Blob([u8], { type: 'image/jpeg' }); }
    const doc = await HXD.upload(blob, pdf ? (file.name || 'مستند.pdf') : 'مستند.jpg', (p, o) => api('POST', p, o)), ts = now(), m = { from: 'c', t: '📄 مستند', ts, doc, fl: 1 };
    S.msgs.push(m); S.msgs = S.msgs.slice(-300); save(); await send({ t: 'msg', text: m.t, doc, fl: 1, ts }); toast('وصل المستند لأخصائيك'); render();
  } catch (e) { toast(e.message || 'تعذّر إرسال المستند'); }
}
async function labImgSend(file) {          // 2.74 صورة تحليل من «ملفي الصحي ← الفحوصات» (لو خزنة المستندات مش متاحة): نفس مسار صور القياس القديم (wkimg lab)
  if (!file) return; toast('جارٍ تجهيز صورة التحليل…');
  try { const x = await picPrep(file), ts = now(), t = '🔬 أرسلتُ صورة تحليل — تجدها في ملفي (الوسائط ← التحاليل)'; send({ t: 'wkimg', id: pid(), kind: 'lab', img: x.img.split(',')[1], ts }); S.msgs.push({ from: 'c', t, ts }); S.msgs = S.msgs.slice(-300); save(); send({ t: 'msg', text: t, ts }); toast('وصلت صورة التحليل لأخصائيك'); render(); } catch (e) { toast(e.message); }
}
async function inbSend(file) {
  if (!file) return; toast('جارٍ تجهيز صورة InBody…');
  try {
    const x = await picPrep(file), ts = now(), t = '🧬 أرسلتُ صورة InBody — تجدها في ملفي (الوسائط ← InBody)';
    send({ t: 'wkimg', id: pid(), kind: 'inb', img: x.img.split(',')[1], ts });
    S.msgs.push({ from: 'c', t, ts }); S.msgs = S.msgs.slice(-300); save(); send({ t: 'msg', text: t, ts }); toast('وصلت صورة InBody لأخصائيك'); render();
  } catch (e) { toast(e.message); }
}
async function phTake(file, si) {
  if (!file) return; toast('جارٍ تجهيز الصورة…');
  try {
    const [a, b, c, th] = await shrink(file, [[1024, 0.72], [860, 0.6], [700, 0.5], [240, 0.6]]), img = [a, b, c].find((x) => x.length < 165000) || c;
    const id = 'p' + now().toString(36) + Math.random().toString(36).slice(2, 5), sl = dayPlan(TODAY).slots[si] || {}, d = dkey(new Date());
    S.photos = (S.photos || []).concat([{ id, d, si, th, ts: now() }]).slice(-30);
    send({ t: 'photo', id, d, si, slot: sl.name || '', img: img.split(',')[1] }); toast('أُرسلت صورة ' + (sl.name || 'وجبتك') + ' لأخصائيك');
  } catch (e) { toast(e.message); }
}
function phStrip(si) {
  const ps = (S.photos || []).filter((p) => p.d === dkey(new Date()) && p.si === si); if (!ps.length) return '';
  return '<div class="phs">' + ps.map((p) => '<figure><img src="' + p.th + '" alt="صورة الوجبة"><figcaption>' + (p.cm ? '<b>' + esc(S.dname) + ':</b> ' + esc(p.cm) : S.outbox.some((q) => q.id === p.id) ? 'بانتظار الإرسال…' : 'وصلت أخصائيك ✓') + '</figcaption></figure>').join('') + '</div>';
}
// ---------- الوصفات: يكتبها الأخصائي لوجبات البنك (خطوات ووقت وصورة) وتصل مع الخطة
function rcpSheet() {
  const [d, si] = sheet.k.split('_').map(Number), s = dayPlan(d).slots[si], r = S.pm.recipes[s.meal] || {};
  return '<div class="rcp">' + (r.img ? '<img src="/m/' + esc(r.img) + '" alt="' + esc(s.meal) + '">' : '') + (r.mins ? '<p class="dim">' + I('clock') + ' التحضير حوالي ' + (+r.mins) + ' دقيقة</p>' : '') + (/^[A-Za-z0-9_-]{11}$/.test(r.yt || '') ? '<div class="pyt rcpyt"><iframe src="https://www.youtube-nocookie.com/embed/' + r.yt + '?playsinline=1&rel=0" title="فيديو التحضير" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>' : '')
    + '<h3>المقادير لك</h3><ul class="plist">' + s.lines.map((l) => '<li>' + esc(lineT(l)) + '</li>').join('') + '</ul>' + ((r.steps || []).length ? '<h3>الطريقة</h3><ol class="steps">' + r.steps.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol>' : '') + (r.tip ? '<div class="banner ok">' + I('sparkle') + '<span>' + esc(r.tip) + '</span></div>' : '') + '</div>';
}
// ---------- التذكيرات: الماء كل ساعتين والوجبات في أوقات خطتك — تصل والتطبيق مغلق (المحطة تعرف الأوقات فقط)
const WATER = [600, 720, 840, 960, 1080, 1200];
const MEDMAX = 4, hm2m = (x) => { const m = /^(\d{1,2}):(\d{2})/.exec(x || ''); return m ? (Math.round((+m[1] * 60 + +m[2]) / 15) * 15) % 1440 : null; };
function remLimit(it) {                              // 0.54: ساعات الهدوء وحد أقصى يومي (الدواء والمواعيد لا تُحذف أبداً)
  const R = S.rem || {}, q = R.quiet ? [hm2m(R.qFrom || '23:00'), hm2m(R.qTo || '07:00')] : null, keep = (x) => x.t === 'med' || x.t === 'appt' || x.t === 'pr';
  const inQ = (m) => q && (q[0] <= q[1] ? m >= q[0] && m < q[1] : m >= q[0] || m < q[1]);
  let out = it.filter((x) => keep(x) || !inQ(x.m)); const cap = +R.cap || 0;
  if (cap) { const order = ['water', 'wpre', 'meal', 'wk', 'adhPm', 'adhAm']; while (out.filter((x) => !x.d).length > cap) { const t = order.find((k) => out.some((x) => x.t === k)); if (!t) break; const i = out.map((x) => x.t).lastIndexOf(t); out.splice(i, 1); } }
  return out;
}
function remItems() {                              // أوقات اليوم المحلية (دقائق من منتصف الليل، مقرّبة لربع ساعة): ماء • وجبات • أذكار الصباح والمساء • مواعيد الدواء (اسم الدواء يبقى على الجوال ولا يصل المحطة)
  const R = S.rem || {}, it = []; if (R.water) { const wp = S.plan ? waterPlan(TODAY) : []; if (wp.length) wp.forEach((x) => it.push(x.si != null ? { m: x.m, t: 'wpre', n: 2, si: x.si, label: dayPlan(TODAY).slots[x.si].name } : { m: x.m, t: 'water', n: x.n })); else WATER.forEach((m) => it.push({ m, t: 'water' })); }
  if (R.meals && S.plan) dayPlan(TODAY).slots.forEach((s) => { const m = hm2m(s.time); if (m != null) it.push({ m, t: 'meal', label: s.name + (s.kcal ? ' • ' + s.kcal + ' سعرة' : '') }); });
  if (R.wh && whx() && whCats().length) { const m = hm2m(R.whT || '09:00'); if (m != null) it.push({ m, t: 'wh' }); }
  if (R.adhAm && isMus()) { const m = hm2m(R.adhAmT || '06:00'); if (m != null) it.push({ m, t: 'adhAm' }); }
  if (S.qk && S.qk.on && S.qk.rt && !qkDoneToday()) { const m = hm2m(S.qk.rt), r = qkRange(qkToday()); if (m != null) it.push({ m, t: 'qk', label: khRange(r.a, r.e) }); }
  if (R.adhPm && isMus()) { const m = hm2m(R.adhPmT || '17:30'); if (m != null) it.push({ m, t: 'adhPm' }); }
  if (R.med) (R.meds || []).slice(0, MEDMAX).forEach((x) => { const m = hm2m(x.t); if (m != null) it.push({ m, t: 'med', label: String(x.n || '').slice(0, 40) }); });
  const P = R.pray ? prNow() : null, q15 = (m) => Math.min(1425, Math.ceil(m / 15) * 15);   // الأذان ثم أقرب ربع ساعة بعده (لا قبله)
  if (P) ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach((k) => it.push({ m: q15(P[k]), t: 'pr', label: PRN[k] + ' ' + hm12(m2hm(P[k])) }));
  if (R.sal && isMus()) { const m = hm2m(R.salT || '21:00'); if (m != null) it.push({ m, t: 'sal' }); if (new Date().getDay() === 5) [10 * 60, 13 * 60 + 30, 17 * 60].forEach((x) => it.push({ m: x, t: 'sal', d: dkey(new Date()) })); }
  const eve = 20 * 60, dk = (t) => dkey(new Date(t));                       // 0.54: تذكير قبل الموعد بيوم (والقياس الأسبوعي) بتاريخ محدد
  const AR = S.apRem || { d: 1, t: '20:00' }, arM = hm2m(AR.t);                 // 2.24 الافتراضي قبلها بيوم 8 مساءً، أو ما حدده الأخصائي، أو لا تذكير
  if (!AR.off && arM != null) (S.appts || []).forEach((a) => { const t = new Date(a.d + 'T12:00').getTime() - AR.d * 864e5; if (AR.d === 0 && hm2m(a.t) != null && arM >= hm2m(a.t)) return; if (t > now() - 864e5) it.push({ m: arM, t: 'appt', d: dk(t), id: a.id, ad: a.d, at: a.t, label: hm12(a.t) + (a.mode ? ' • ' + a.mode : '') }); });
  if (S.plan && S.planAt && !mqSet()) it.push({ m: eve, t: 'wk', d: dk(wkBase() + WKD - 864e5) });
  if (S.plan && S.planAt && R.mq && mqSet()) {   // 0.82: موعد القياس الأسبوعي على الشاشة بالساعة التي يحددها العميل، ومعه صورة الشهر إن حان
    const z = mqSnz('w'), nx = z ? z.until : mqNext(now()), mm = hm2m(S.mq.t), dd = dk(nx);
    if (mm != null) { it.push({ m: eve, t: 'wk', d: dk(nx - 864e5) }); it.push({ m: mm, t: 'mq', d: dd }); if (!mqSnz('b') && nx - (lastOf(S.bodies) || S.planAt - BDD) >= BDD) it.push({ m: Math.min(1425, mm + 15), t: 'bd', d: dd }); }
  }
  return remLimit(it);
}
async function remSync(force) {
  if (!S || !S.cid) return; const it = remItems(), off = new Date().getTimezoneOffset(), sig = JSON.stringify(it) + off + '|a2'; if (!force && sig === S.remSig) return;
  try { if ('caches' in window) await (await caches.open('hissati-rem')).put('/rem', new Response(JSON.stringify({ items: it }), { headers: { 'content-type': 'application/json' } })); } catch (e) { }
  const ats = [...new Set(it.filter((x) => x.d).map((x) => Math.round((new Date(x.d + 'T00:00').getTime() + x.m * 60000) / 900000) * 900).filter((x) => x * 1000 > now() - 60000))].sort((a, b) => a - b);      // 2.26 المؤرَّخ يصحّي الجوال في يومه فقط
  try { await api('POST', '/v1/remind', { mins: [...new Set(it.filter((x) => !x.d).map((x) => ((x.m + off) % 1440 + 1440) % 1440))], ats }); S.remSig = sig; save(); } catch (e) { }
}
function remCard() {
  const R = S.rem || {}, tg = (k, t, d) => '<label class="remrow"><span><b>' + t + '</b><span class="dim">' + d + '</span></span><input type="checkbox" class="sw" data-rem="' + k + '"' + (R[k] ? ' checked' : '') + '></label>';
  const tm = (k, def, lbl) => '<div class="remsub"><label class="dim" for="rt_' + k + '">' + lbl + '</label><input id="rt_' + k + '" class="inp tm" type="time" step="900" data-remt="' + k + '" value="' + esc(R[k] || def) + '"></div>';
  const meds = R.med ? '<div class="remsub meds">' + (R.meds || []).map((x, i) => '<div class="medrow"><input class="inp" type="text" maxlength="40" placeholder="اسم الدواء (اختياري)" aria-label="اسم الدواء ' + (i + 1) + '" data-med="n|' + i + '" value="' + esc(x.n || '') + '"><input class="inp tm" type="time" step="900" aria-label="وقت الدواء ' + (i + 1) + '" data-med="t|' + i + '" value="' + esc(x.t || '08:00') + '"><button class="btn sm sec" data-act="medDel" data-v="' + i + '" aria-label="حذف الموعد ' + (i + 1) + '">' + I('x') + '</button></div>').join('')
    + ((R.meds || []).length < MEDMAX ? '<button class="btn sm sec" data-act="medAdd">' + I('plus') + ' أضف موعد دواء</button>' : '<span class="dim">وصلت للحد الأقصى (' + MEDMAX + ' مواعيد)</span>') + '<span class="dim">اسم الدواء يبقى على جوالك فقط؛ المحطة تعرف الوقت وحده.</span></div>' : '';
  // 0.60: أربع مجموعات تُطوى وتُفتح، والمطوية تعرض عدد المفعّل؛ نفس المفاتيح ونفس data-rem
  const O = V.remOpen || (V.remOpen = {}), cnt = (ks) => ks.filter((k) => R[k]).length;
  const grp = (k, t, on, body) => '<div class="remg' + (O[k] ? ' open' : '') + '"><button class="remgh" data-act="remG" data-v="' + k + '" aria-expanded="' + !!O[k] + '"><b>' + t + '</b><span class="dim">' + (on ? on + ' مفعّل' : 'غير مفعّل') + '</span>' + I('back') + '</button>' + (O[k] ? '<div class="remgb">' + body + '</div>' : '') + '</div>';
  return '<section class="card stack remcard"><h3>' + I('bell') + ' التذكيرات</h3>'
    + grp('eat', '🍽 الأكل والماء', cnt(['water', 'meals']), tg('water', 'شرب الماء', 'كل ساعتين من 10 صباحاً إلى 8 مساءً') + tg('meals', 'مواعيد الوجبات', 'في أوقات وجبات خطتك'))
    + grp('misc', '⚖ القياس والعجلة', cnt(['mq', 'wh']), tg('mq', '⚖ قياس الأسبوع وصورة الشهر', 'تذكير على الشاشة في موعدك الذي حددته') + tg('wh', '🎡 عجلة رسالة اليوم', 'تذكير صباحي: عجلتك جاهزة') + (R.wh ? tm('whT', '09:00', 'وقت التذكير') : ''))
    + (isMus() ? grp('pray', '🕌 الصلاة والأذكار والصلاة على النبي ﷺ', cnt(['adhAm', 'adhPm', 'pray', 'sal']), tg('adhAm', 'أذكار الصباح', 'تذكير يومي بوقتك المفضّل') + (R.adhAm ? tm('adhAmT', '06:00', 'وقت أذكار الصباح') : '')
      + tg('adhPm', 'أذكار المساء', 'تذكير يومي بوقتك المفضّل') + (R.adhPm ? tm('adhPmT', '17:30', 'وقت أذكار المساء') : '')
      + tg('pray', '🕌 مواقيت الصلاة', 'تذكير عند كل صلاة حسب مدينتك (الهيئة المصرية لمصر، وأم القرى للسعودية)') + (R.pray ? '<div class="remsub"><label class="dim" for="prCity">مدينتي</label><select class="inp" id="prCity" data-prcity>' + cityOpts(R.prCity) + '</select></div>' : '')
      + tg('sal', 'ﷺ الصلاة على النبي', 'تذكير يومي بوقتك، ويوم الجمعة ثلاث مرات') + (R.sal ? tm('salT', '21:00', 'وقت التذكير اليومي') : '')) : '')
    + grp('med', '💊 الدواء', cnt(['med']), tg('med', 'موعد الدواء', 'تذكير بأوقات أدويتك أو مكمّلاتك') + meds + '<p style="margin:8px 0 0"><button class="btn sm sec" data-act="medph">📷 صوّر أدويتك لأخصائيك</button></p><p class="dim" style="margin:4px 0 0">صورة واحدة لكل العلب، تصل لأخصائيك وحده مشفّرة.</p>')
    + grp('quiet', '🌙 ساعات الهدوء والحد الأقصى', cnt(['quiet']) + (+R.cap ? 1 : 0), '<label class="remrow"><span><b>ساعات الهدوء</b><span class="dim">لا تذكيرات (إلا الدواء والمواعيد) في هذه الساعات</span></span><input type="checkbox" class="sw" data-rem="quiet"' + (R.quiet ? ' checked' : '') + '></label>' + (R.quiet ? '<div class="remsub"><label class="dim" for="rt_qFrom">من</label><input id="rt_qFrom" class="inp tm" type="time" step="900" data-remt="qFrom" value="' + esc(R.qFrom || '23:00') + '"><label class="dim" for="rt_qTo">إلى</label><input id="rt_qTo" class="inp tm" type="time" step="900" data-remt="qTo" value="' + esc(R.qTo || '07:00') + '"></div>' : '')
      + '<div class="remsub"><label class="dim" for="remCap">الحد الأقصى للتذكيرات في اليوم</label><select class="inp" id="remCap" data-remcap>' + [[0, 'بلا حد'], [5, '5'], [8, '8'], [12, '12']].map((o) => '<option value="' + o[0] + '"' + ((+R.cap || 0) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>'
      + '<label class="remrow"><span><b>صوت المنبّه</b><span class="dim">رنّة هادئة عندما يظهر التذكير على الشاشة</span></span><input type="checkbox" class="sw" data-remsound="1"' + (R.sound === false ? '' : ' checked') + '></label>')
    + (pushState() === 'on' ? '<p class="dim">تصلك والتطبيق مغلق. تُقرَّب الأوقات لأقرب ربع ساعة.</p>' : '<p class="dim">تحتاج تفعيل الإشعارات؛ يُطلب الإذن عند التشغيل.</p>') + '</section>';
}
// ---------- العادات: مكتبة عادات صحية يختار منها العميل ما يتابعه في «اليوم»، لكل عادة تصميم خاص، وسلسلة أيام 🔥 وأسبوع ملوّن
// القيم في سجل اليوم (S.log[يوم].h) فتصل الأخصائي مع المتابعة اليومية؛ والماء هو كاسات اليوم نفسها.
const HABITS = [
  { id: 'adhkar', n: 'أذكار الصباح', ic: '📿', c: '#6fe3a9', why: 'للمسلم: أذكار الصباح من حصن المسلم، تلمس الذكر لكل مرة ويمتلئ القلب بالأخضر حتى يكتمل — طمأنينة تبدأ بها يومك.', ok: (v) => adhDone(v) >= ADH_TOTAL },
  { id: 'adhkarPm', n: 'أذكار المساء', ic: '🌙', c: '#b9b2ff', why: 'أذكار المساء من حصن المسلم: تلمس الذكر لكل مرة ويمتلئ القلب بالبنفسجي حتى يكتمل — تختم به يومك بسكينة.', ok: (v) => adhDone(v, 'adhkarPm') >= ADH_PM_TOTAL },
  { id: 'water', n: 'شرب الماء', ic: '💧', c: '#7fa8ff', why: 'الماء يقلل الجوع الكاذب ويحسّن الطاقة والتركيز وعمل الكلى. هدفك من خطتك.', ok: (v) => v >= hWaterGoal() },
  { id: 'steps', n: 'المشي اليومي', ic: '🚶', c: '#6fe3a9', why: '8 آلاف خطوة يومياً مرتبطة بصحة القلب وحرق أفضل وتحكم في الشهية — دون نادٍ رياضي.', goal: 8000, ok: (v) => v >= 8000 },
  { id: 'sleep', n: 'النوم الكافي', ic: '😴', c: '#b39dff', why: 'النوم أقل من 7 ساعات يرفع هرمون الجوع ويزيد الرغبة في السكريات. الهدف 7–9 ساعات.', ok: (v) => v >= 7 && v <= 9 },
  { id: 'veg', n: 'خضار وفاكهة', ic: '🥗', c: '#8fd16a', why: '5 حصص يومياً من الخضار والفاكهة: ألياف تُشبع وفيتامينات تحمي — املأ صحنك الملوّن.', ok: (v) => v >= 5 },
  { id: 'sugar', n: 'يوم بلا سكر مضاف', ic: '🍬', c: '#ff9d88', why: 'بلا حلويات ولا مشروبات غازية أو عصائر محلّاة. كل يوم تكسبه يقوّي سلسلتك.', ok: (v) => v === 1 },
  { id: 'move', n: 'النشاط البدني', ic: '⚡', c: '#ffd27a', why: '30 دقيقة حركة يومياً (مشي سريع، رياضة، درج) — اشحن بطاريتك 10 دقائق في كل مرة.', ok: (v) => v >= 30 },
  { id: 'breath', n: 'تنفّس وهدوء', ic: '🫧', c: '#7fe3e0', why: 'التوتر يدفع للأكل العاطفي. دقيقتان من التنفّس الهادئ تخفضه — جلسة موجّهة داخل التطبيق.', ok: (v) => v >= 1 },
  { id: 'mindful', n: 'أكل بوعي بلا شاشة', ic: '🍽', c: '#f6a6d1', why: 'الأكل ببطء ودون جوال أو تلفاز يمنح الشبع وقته (20 دقيقة) فتأكل أقل وتستمتع أكثر.', ok: (v) => (v || []).length >= 2 },
  { id: 'kitchen', n: 'المطبخ مغلق ليلاً', ic: '🌙', c: '#9dbbff', why: 'لا أكل بعد العشاء حتى النوم: نوم أعمق وهضم أريح وسعرات أقل دون حرمان.', ok: (v) => v === 1 },
  { id: 'coffee', n: 'كافيين باعتدال', ic: '☕', c: '#d9a77a', why: 'حتى 3 أكواب يومياً، وآخرها قبل العصر، حتى لا يسرق نومك.', ok: (v) => v != null && v <= 3 },
  // ---- مكتبة العصر (0.39): عادات رقمية ونفسية وحركية صغيرة لكل منها تصميم خاص
  { id: 'social', n: 'استراحة من السوشيال ميديا', ic: '📵', c: '#ff8fb1', why: 'يوم بلا تصفّح التطبيقات الاجتماعية: وقت وتركيز يعودان إليك، وأكل أقل أمام الشاشة. ابدأ بيوم واحد وابنِ سلسلتك.', ok: (v) => v === 1 },
  { id: 'sunset', n: 'شاشات مطفأة قبل النوم', ic: '📴', c: '#9aa7ff', why: 'أطفئ الجوال والتلفاز قبل نومك بساعة: ضوء الشاشة يؤخّر النعاس، وغيابه يساعد على نوم أسرع وأهدأ.', ok: (v) => v === 1 },
  { id: 'gratitude', n: 'امتنان: ثلاث نعم', ic: '🌸', c: '#ffb86b', why: 'تذكّر أو اكتب ثلاثة أشياء تشكر عليها اليوم. الممارسة اليومية للامتنان ترتبط بتحسّن المزاج وهدوء البال.', ok: (v) => v >= 3 },
  { id: 'sunlight', n: 'شمس الصباح', ic: '☀️', c: '#ffd166', why: '15 دقيقة من ضوء النهار صباحاً تضبط ساعتك الداخلية فتنعكس على نومك وطاقتك ومزاجك.', ok: (v) => v >= 15 },
  { id: 'breaks', n: 'حركة كل ساعة', ic: '⏱', c: '#7be0c3', why: 'الجلوس الطويل يُبطئ الجسم: قم وتحرّك دقيقتين كل ساعة (تمشَّ، تمدّد، اشرب ماء). الهدف 5 مرات في يومك.', ok: (v) => v >= 5 },
  { id: 'reading', n: 'قراءة أو وِرد هادئ', ic: '📖', c: '#c4a8ff', why: '10 دقائق من القراءة أو وِردك اليومي بدل التصفّح: هدوء يختم يومك ويبني عادة تدوم.', ok: (v) => v >= 10 },
  { id: 'meds', n: 'الدواء والمكمّلات في موعدها', ic: '💊', c: '#7fc8ff', why: 'التزامك بدوائك أو مكمّلاتك كما وصفها طبيبك أو أخصائيك أهم من كل عادة. فعّل تذكير الدواء من «الإعدادات».', ok: (v) => v === 1 },
  { id: 'stretch', n: 'تمدّد وإطالة', ic: '🧘', c: '#8de0a0', why: '5 دقائق من التمدّد تخفّف شدّ الظهر والرقبة وتحسّن مرونتك — مناسب لمن يجلس كثيراً.', ok: (v) => v >= 5 },
  { id: 'postwalk', n: 'مشي بعد الوجبة', ic: '🚶‍♀️', c: '#f0a36b', why: 'مشي هادئ 10 دقائق بعد الوجبة يساعد على ضبط سكر الدم بعدها ويخفّف الثقل. (لمرضى السكري: استشر أخصائيك.)', ok: (v) => v >= 1 }
];
const HB = (id) => HABITS.find((h) => h.id === id);
function hWaterGoal() { const dp = S.plan ? dayPlan(TODAY) : {}, wt = +(dp.water || DATA.water || 2.5); return Math.max(4, Math.min(16, Math.round(wt / CUP))); }
const RELH = ['adhkar', 'adhkarPm'];
function hList() { if (!Array.isArray(S.habits)) S.habits = ['water']; if (!S.habits.includes('sleep')) S.habits.push('sleep'); return S.habits.filter((id) => HB(id) && (isMus() || !RELH.includes(id))); }      // 1.74 (قرار المالك): النوم يُسجَّل لكل العملاء تلقائياً
function hVal(id, k) { const L = S.log[k || dkey(new Date())]; if (!L) return null; if (id === 'water') return L.water || 0; return L.h ? L.h[id] : null; }
function hSet(id, v) { const L = dl(TODAY); if (id === 'water') L.water = v; else { L.h = L.h || {}; if (v == null) delete L.h[id]; else L.h[id] = v; } queueLog(dkey(new Date())); }
function hOkDay(id, k) { const v = hVal(id, k); return v != null && HB(id).ok(v); }
function hStreak(id) { let n = 0, d = new Date(); if (!hOkDay(id, dkey(d))) d.setDate(d.getDate() - 1); while (n < 400 && hOkDay(id, dkey(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
function hWeek(id) { return [6, 5, 4, 3, 2, 1, 0].map((b) => { const d = new Date(now() - b * 86400000), k = dkey(d), v = hVal(id, k); return '<i class="' + (v == null ? '' : HB(id).ok(v) ? 'ok' : 'no') + (b === 0 ? ' td' : '') + '" title="' + esc(DATA.dayNames[d.getDay()] || '') + '"></i>'; }).join(''); }
function hArc(p, r, w, col) { const C = Math.PI * r; return '<path d="M' + (60 - r) + ' 60 A' + r + ' ' + r + ' 0 0 1 ' + (60 + r) + ' 60" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="' + w + '" stroke-linecap="round"/><path d="M' + (60 - r) + ' 60 A' + r + ' ' + r + ' 0 0 1 ' + (60 + r) + ' 60" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - Math.min(1, p))) + '"/>'; }
function hWidget(h) {
  const v = hVal(h.id), b = (k, lbl, cls) => '<button class="' + (cls || '') + '" data-act="hb" data-v="' + h.id + '" data-k="' + k + '">' + lbl + '</button>';
  switch (h.id) {
    case 'water': { const g = hWaterGoal(), n = v || 0, pct = Math.min(1, n / g);
      return '<div class="hw-water" id="wrow"><svg viewBox="0 0 60 100" class="bottle" aria-hidden="true"><defs><clipPath id="bt"><path d="M22 4h16v12l8 10v66a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V26l8-10z"/></clipPath></defs><g clip-path="url(#bt)"><rect x="0" y="0" width="60" height="100" fill="rgba(255,255,255,.07)"/><rect class="wv" x="0" y="' + (100 - 88 * pct) + '" width="60" height="100" fill="url(#wg)"/></g><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c4ff"/><stop offset="1" stop-color="#5d86f0"/></linearGradient><path d="M22 4h16v12l8 10v66a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V26l8-10z" fill="none" stroke="rgba(169,196,255,.7)" stroke-width="2"/></svg>'
        + '<div class="hwr"><b class="big">' + (n * CUP).toFixed(2).replace(/\.?0+$/, '') + ' <small>من ' + (g * CUP).toFixed(1) + ' لتر</small></b><div class="cups">' + Array.from({ length: g }, (_, i) => '<button class="' + (i < n ? 'f' : '') + '" data-act="water" data-v="' + (i + 1) + '" aria-label="' + (i + 1) + ' أكواب"></button>').join('') + '</div><span class="dim">كوب = 250 مل • المس الكوب</span></div></div>'; }
    case 'steps': { const n = v || 0;
      return '<div class="hw-gauge"><svg viewBox="0 0 120 70">' + hArc(n / 8000, 48, 10, h.c) + '<text x="60" y="52" text-anchor="middle" class="gv">' + n.toLocaleString('en') + '</text><text x="60" y="66" text-anchor="middle" class="gl">من 8,000 خطوة</text></svg><div class="row hbtns">' + b('-1000', '−1000', 'btn sm sec') + b('set', 'اكتب العدد', 'btn sm sec') + b('+1000', '+1000', 'btn sm') + '</div></div>'; }
    case 'sleep': { const n = v || 0;
      return '<div class="hw-sleep"><div class="sky"><span class="moon"></span>' + [12, 30, 55, 72, 88].map((x, i) => '<i class="star" style="left:' + x + '%;top:' + (14 + (i * 23) % 50) + '%"></i>').join('') + '<b>' + (n ? n + ' ساعات' : 'كم نمت؟') + '</b>' + (n ? '<small>' + (h.ok(n) ? 'نوم مثالي ✨' : n < 7 ? 'أقل من حاجتك' : 'أكثر من المعتاد') + '</small>' : '') + '</div><div class="chips">' + [5, 6, 7, 8, 9, 10].map((x) => b(x, x + 'س', 'chip' + (n === x ? ' on' : '') + (x >= 7 && x <= 9 ? ' good' : ''))).join('') + '</div>' + (n ? '<div class="slq"><span class="dim">جودة نومك</span><div class="chips">' + [['g', 'جيد'], ['m', 'متوسط'], ['b', 'سيئ']].map((q) => '<button class="chip' + (hVal('sleepQ') === q[0] ? ' on' : '') + '" data-act="hb" data-v="sleepQ" data-k="' + q[0] + '">' + q[1] + '</button>').join('') + '</div></div>' : '') + '</div>'; }
    case 'veg': { const n = v || 0, cols = ['#8fd16a', '#ff9d6b', '#e85d75', '#ffd27a', '#6fe3a9'];
      const sl = cols.map((c, i) => { const a0 = (i / 5) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / 5) * 2 * Math.PI - Math.PI / 2, x0 = 50 + 40 * Math.cos(a0), y0 = 50 + 40 * Math.sin(a0), x1 = 50 + 40 * Math.cos(a1), y1 = 50 + 40 * Math.sin(a1);
        return '<path data-act="hb" data-v="veg" data-k="' + i + '" d="M50 50 L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A40 40 0 0 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Z" fill="' + (i < n ? c : 'rgba(255,255,255,.08)') + '" stroke="#16224f" stroke-width="2.5" style="cursor:pointer"><title>' + (i + 1) + ' حصص</title></path>'; }).join('');
      return '<div class="hw-plate"><svg viewBox="0 0 100 100" role="img" aria-label="' + n + ' من 5 حصص"><circle cx="50" cy="50" r="47" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.25)" stroke-width="2"/>' + sl + '<circle cx="50" cy="50" r="13" fill="#16224f"/><text x="50" y="55" text-anchor="middle" class="gv">' + n + '/5</text></svg><span class="dim">المس قطعة لكل حصة: كوب خضار، أو ثمرة فاكهة</span></div>'; }
    case 'sugar': case 'kitchen': { const st = hStreak(h.id), yes = h.id === 'sugar' ? 'اليوم بلا سكر ✓' : 'أغلقتُ المطبخ ✓', no = h.id === 'sugar' ? 'تناولت سكراً' : 'أكلت بعد العشاء';
      return '<div class="hw-streak"><div class="flame' + (v === 1 ? ' lit' : '') + '"><span>' + (h.id === 'sugar' ? '🔥' : '🌙') + '</span><b>' + st + '</b><small>' + (st === 1 ? 'يوم' : 'أيام') + ' متتالية</small></div><div class="col">' + b(1, yes, 'btn sm' + (v === 1 ? '' : ' sec')) + b(0, no, 'btn sm sec' + (v === 0 ? ' bad' : '')) + '</div></div>'; }
    case 'move': { const n = v || 0;
      return '<div class="hw-battery"><div class="bat">' + [0, 1, 2].map((i) => b(i, '', 'cell' + (n >= (i + 1) * 10 ? ' on' : ''))).join('') + '<span class="tip"></span></div><b>' + n + ' / 30 دقيقة</b><span class="dim">' + (n >= 30 ? '⚡ مشحون بالكامل!' : 'كل خانة = 10 دقائق حركة') + '</span></div>'; }
    case 'breath': { const n = v || 0;
      return '<div class="hw-breath"><button class="orb" data-act="breathe" aria-label="ابدأ جلسة التنفس"><span>ابدأ</span></button><div><b>' + (n ? n + (n === 1 ? ' جلسة' : ' جلسات') + ' اليوم' : 'دقيقتان فقط') + '</b><span class="dim">شهيق 4 • احبس 4 • زفير 6 ثوانٍ</span></div></div>'; }
    case 'mindful': { const sel = v || [], sl = S.plan ? dayPlan(TODAY).slots : [];
      return '<div class="hw-mind"><div class="chips">' + sl.map((s, i) => b(i, (sel.indexOf(i) >= 0 ? '✓ ' : '') + esc(s.name), 'chip' + (sel.indexOf(i) >= 0 ? ' on' : ''))).join('') + '</div><span class="dim">علّم الوجبة التي أكلتها ببطء ودون شاشة</span></div>'; }
    case 'adhkarPm': { const dn = adhDone(v, 'adhkarPm'), p = dn / ADH_PM_TOTAL;
      return '<div class="hw-adhkar pm"><div class="adheart">' + heartSvg(p, 0, 1) + '</div><div class="col"><b class="big">' + (p >= 1 ? 'اكتملت 🌙' : Math.round(p * 100) + '%') + '</b><span class="dim">' + dn + ' من ' + ADH_PM_TOTAL + ' • ' + ADHKAR_PM.length + ' ذكراً</span><button class="btn sm" data-act="adhkar" data-v="adhkarPm">' + (p >= 1 ? 'عرض الأذكار' : dn ? 'أكمل الأذكار' : 'ابدأ أذكار المساء') + '</button></div></div>'; }
    case 'adhkar': { const dn = adhDone(v), p = dn / ADH_TOTAL;
      return '<div class="hw-adhkar"><div class="adheart">' + heartSvg(p) + '</div><div class="col"><b class="big">' + (p >= 1 ? 'اكتملت 🤍' : Math.round(p * 100) + '%') + '</b><span class="dim">' + dn + ' من ' + ADH_TOTAL + ' • ' + ADHKAR.length + ' ذكراً</span><button class="btn sm" data-act="adhkar">' + (p >= 1 ? 'عرض الأذكار' : dn ? 'أكمل الأذكار' : 'ابدأ أذكار الصباح') + '</button></div></div>'; }
    case 'social': case 'sunset': case 'meds': { const on = v === 1, T = { social: ['أغلقت التطبيقات اليوم ✓', 'تصفّحت'], sunset: ['أطفأت الشاشات ✓', 'سهرت مع الشاشة'], meds: ['أخذتها في موعدها ✓', 'نسيت أو تأخرت'] }[h.id], st = hStreak(h.id);
      const ico = h.id === 'meds' ? '<svg viewBox="0 0 64 64" class="pill' + (on ? ' on' : '') + '" aria-hidden="true"><g transform="rotate(-35 32 32)"><rect x="6" y="20" width="52" height="24" rx="12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 20h14a12 12 0 0 1 0 24H32z" fill="currentColor" opacity="' + (on ? '.85' : '.18') + '"/><path d="M32 20v24" stroke="currentColor" stroke-width="3"/></g></svg>'
        : h.id === 'sunset' ? '<svg viewBox="0 0 64 64" class="scr' + (on ? ' on' : '') + '" aria-hidden="true"><rect x="16" y="6" width="32" height="52" rx="7" fill="none" stroke="currentColor" stroke-width="3"/><rect x="21" y="13" width="22" height="34" rx="2" fill="currentColor" opacity="' + (on ? '.06' : '.5') + '"/><path d="M38 24a8 8 0 1 1-9 11 6.5 6.5 0 0 0 9-11z" fill="currentColor" opacity="' + (on ? '1' : '0') + '"/><circle cx="32" cy="52" r="2" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 64 64" class="ph' + (on ? ' on' : '') + '" aria-hidden="true"><rect x="18" y="5" width="28" height="54" rx="6" fill="none" stroke="currentColor" stroke-width="3"/><rect x="23" y="12" width="18" height="30" rx="2" fill="currentColor" opacity="' + (on ? '.1' : '.45') + '"/><g opacity="' + (on ? '1' : '0') + '"><rect x="26" y="24" width="12" height="9" rx="2" fill="currentColor"/><path d="M28 24v-3a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.5"/></g></svg>';
      return '<div class="hw-tog ' + h.id + (on ? ' lit' : '') + '"><div class="togi">' + ico + '<b>' + st + '</b><small>' + (st === 1 ? 'يوم' : 'أيام') + ' متتالية</small></div><div class="col">' + b(1, T[0], 'btn sm' + (on ? '' : ' sec')) + b(0, T[1], 'btn sm sec' + (v === 0 ? ' bad' : '')) + '</div></div>'; }
    case 'sunlight': case 'reading': case 'stretch': { const n = v || 0, goal = h.id === 'sunlight' ? 15 : h.id === 'reading' ? 10 : 5, opts = h.id === 'stretch' ? [2, 5, 10, 15] : [5, 10, 15, 20, 30], pct = Math.min(1, n / goal);
      const art = h.id === 'sunlight' ? '<svg viewBox="0 0 120 60" class="sunart" aria-hidden="true"><path d="M10 54h100" stroke="currentColor" stroke-width="2" opacity=".4"/><g style="transform:translateY(' + ((1 - pct) * 22).toFixed(0) + 'px)"><circle cx="60" cy="44" r="14" fill="currentColor" opacity="' + (.35 + .65 * pct).toFixed(2) + '"/>' + Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i + 0.5) / 9 * Math.PI, x1 = 60 + Math.cos(a) * 20, y1 = 44 + Math.sin(a) * 20, x2 = 60 + Math.cos(a) * 28, y2 = 44 + Math.sin(a) * 28; return '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="' + (pct * 9 > i ? 1 : .15) + '"/>'; }).join('') + '</g></svg>'
        : h.id === 'reading' ? '<svg viewBox="0 0 120 60" class="bookart" aria-hidden="true"><path d="M60 14C48 8 28 8 14 12v38c14-4 34-4 46 2 12-6 32-6 46-2V12C92 8 72 8 60 14z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M60 14v38" stroke="currentColor" stroke-width="2.5"/>' + [0, 1, 2, 3].map((i) => '<path d="M22 ' + (22 + i * 8) + 'h26" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="' + (pct * 4 > i ? .9 : .15) + '"/>').join('') + '</svg>'
        : '<svg viewBox="0 0 120 60" class="stretchart" aria-hidden="true"><path d="M20 55h80" stroke="currentColor" stroke-width="2" opacity=".35"/><circle cx="' + (40 + 36 * pct).toFixed(0) + '" cy="14" r="7" fill="currentColor"/><path d="M' + (40 + 36 * pct).toFixed(0) + ' 22 L' + (58 + 16 * pct).toFixed(0) + ' ' + (44 - 10 * pct).toFixed(0) + ' L' + (84 + 6 * pct).toFixed(0) + ' 55 M' + (58 + 16 * pct).toFixed(0) + ' ' + (44 - 10 * pct).toFixed(0) + ' L44 55 M' + (50 + 8 * pct).toFixed(0) + ' 30 L' + (30 - 8 * pct).toFixed(0) + ' ' + (14 - 2 * pct).toFixed(0) + '" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      return '<div class="hw-mins ' + h.id + '"><div class="minart">' + art + '</div><div class="hwr"><b class="big">' + n + ' <small>من ' + goal + ' دقيقة</small></b><div class="bar"><i style="width:' + (pct * 100).toFixed(0) + '%"></i></div><div class="chips">' + opts.map((x) => b(x, x + 'د', 'chip' + (n === x ? ' on' : '') + (x >= goal ? ' good' : ''))).join('') + '</div></div></div>'; }
    case 'gratitude': { const n = v || 0;
      const petal = (i) => { const on = n > i; return '<button class="petal' + (on ? ' on' : '') + '" data-act="hb" data-v="gratitude" data-k="' + i + '" aria-label="نعمة ' + (i + 1) + '" aria-pressed="' + on + '"><svg viewBox="0 0 40 52" aria-hidden="true"><path d="M20 4C32 14 34 30 20 46 6 30 8 14 20 4z" fill="' + (on ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>' + (on ? '<path d="M20 14v26" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-linecap="round"/>' : '') + '</svg><span>' + (i + 1) + '</span></button>'; };
      return '<div class="hw-grat"><div class="petals">' + [0, 1, 2].map(petal).join('') + '</div><span class="dim">' + (n >= 3 ? 'ثلاث نعم… الحمد لله 🌸' : 'المس بتلة لكل نعمة تذكرها أو تكتبها') + '</span></div>'; }
    case 'breaks': { const n = v || 0;
      return '<div class="hw-clock"><svg viewBox="0 0 110 110" class="clk" aria-hidden="true"><circle cx="55" cy="55" r="48" fill="none" stroke="currentColor" stroke-width="3" opacity=".3"/>' + Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 2 * Math.PI - Math.PI / 2, x = 55 + 38 * Math.cos(a), y = 55 + 38 * Math.sin(a); return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5.5" fill="' + (i < n ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2"/>'; }).join('') + '<text x="55" y="63" text-anchor="middle" class="gv">' + n + '</text></svg><div class="col"><div class="dots">' + Array.from({ length: 8 }, (_, i) => b(i, '', 'dt' + (i < n ? ' on' : ''))).join('') + '</div><span class="dim">' + (n >= 5 ? 'جسمك يشكرك ✨' : 'المس نقطة كلما قمت وتحرّكت دقيقتين') + '</span></div></div>'; }
    case 'postwalk': { const n = v || 0, sl = S.plan ? dayPlan(TODAY).slots.slice(0, 3) : [];
      return '<div class="hw-walk"><div class="steps3">' + [0, 1, 2].map((i) => b(i, '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 32c4-2 5-9 5-14 0-3 2-5 4-5s3 2 3 5c0 6-1 12 4 15 3 2 8 1 8 1" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg><span>' + (sl[i] ? esc(sl[i].name) : 'وجبة ' + (i + 1)) + '</span>', 'wk' + (i < n ? ' on' : ''))).join('') + '</div><span class="dim">' + (n >= 1 ? 'مشيت ' + n + (n === 1 ? ' مرة' : ' مرات') + ' بعد الأكل 🚶' : 'علّم الوجبة التي مشيت 10 دقائق بعدها') + '</span></div>'; }

    case 'coffee': { const n = v == null ? -1 : v;
      return '<div class="hw-coffee"><div class="mugs">' + [0, 1, 2, 3, 4, 5].map((i) => b(i, '☕', 'mug' + (i < n ? ' on' : '') + (i >= 3 ? ' over' : ''))).join('') + '</div><div class="row">' + b('z', 'لا كافيين اليوم', 'btn sm sec' + (n === 0 ? ' on' : '')) + '<b class="' + (n > 3 ? 'warn' : '') + '">' + (n < 0 ? 'كم كوباً؟' : n + (n === 1 ? ' كوب' : ' أكواب') + ' • الحد 3') + '</b></div></div>'; }
  }
  return '';
}
function hCard(id) {
  const h = HB(id), st = hStreak(id), ok = hOkDay(id);
  return '<section class="card hb' + (ok ? ' done' : '') + '" style="--hc:' + h.c + '" data-hb="' + id + '"><div class="hbh"><span class="hbi">' + h.ic + '</span><h3>' + h.n + '</h3>' + (st ? '<span class="hbs" title="أيام متتالية">🔥 ' + st + '</span>' : '') + (ok ? '<span class="hbok">' + I('check') + '</span>' : '') + '</div>' + hWidget(h) + '<div class="hbw" aria-label="آخر 7 أيام">' + hWeek(id) + '</div></section>';
}
function habitsHome() { const ls = hList(); return '<div class="row hbhead"><h2>عاداتي</h2><button class="btn sm sec" data-act="habits">' + I('plus') + ' العادات</button></div>' + qkCard() + (ls.length ? ls.map(hCard).join('') : '<div class="card dim">لا عادات في صفحتك. اختر من «العادات» ما تريد تنميته.</div>'); }
function habitsSheet() {
  const ls = hList();
  return '<p class="dim">اختر العادات التي تريد تنميتها؛ تظهر في «اليوم» بتصميمها، ويرى أخصائيك تقدّمك فيها. ابدأ بعادتين أو ثلاث.</p><div class="hlib">' + HABITS.filter((h) => isMus() || !RELH.includes(h.id)).map((h) => { const on = ls.indexOf(h.id) >= 0;
    return '<div class="hli' + (on ? ' on' : '') + '" style="--hc:' + h.c + '"><span class="hbi">' + h.ic + '</span><div><b>' + h.n + '</b><span class="dim">' + h.why + '</span></div><button class="btn sm' + (on ? ' sec' : '') + '" data-act="htoggle" data-v="' + h.id + '">' + (on ? 'إزالة' : I('plus') + ' أضف') + '</button></div>'; }).join('') + '</div>';
}
function habitsProgress() {
  const ls = hList(); if (!ls.length) return '';
  return '<section class="card stack"><div class="row" style="justify-content:space-between"><h3>عاداتي هذا الأسبوع</h3><button class="btn sm sec" data-act="habits">تعديل</button></div><div class="hgrid">' + ls.map((id) => { const h = HB(id), n = [0, 1, 2, 3, 4, 5, 6].filter((b) => hOkDay(id, dkey(new Date(now() - b * 86400000)))).length;
    return '<div class="hrow" style="--hc:' + h.c + '"><span>' + h.ic + ' ' + h.n + '</span><div class="hbw">' + hWeek(id) + '</div><b>' + n + '/7</b></div>'; }).join('') + '</div></section>';
}
// جلسة تنفّس موجّهة: طبقة مستقلة خارج #root فلا تقطعها إعادة الرسم
function breathe() {
  if (document.getElementById('brx')) return; const ph = [['شهيق', 4000, 'in'], ['احبس', 4000, 'hold'], ['زفير', 6000, 'out']], total = 120000, t0 = now();
  const el = document.createElement('div'); el.id = 'brx'; el.className = 'brx'; el.innerHTML = '<div class="brc"><div class="brring"></div><b id="brt">استعد</b><small id="brs">دقيقتان</small></div><button class="btn sec" id="brstop">إنهاء</button>'; document.body.appendChild(el);
  let i = 0, tm = 0; const step = () => { const left = total - (now() - t0); if (left <= 0) return done(true); const p = ph[i % 3]; el.querySelector('.brring').className = 'brring ' + p[2]; el.querySelector('#brt').textContent = p[0]; el.querySelector('#brs').textContent = Math.ceil(left / 1000) + ' ث'; i++; tm = setTimeout(step, p[1]); };
  const done = (full) => { clearTimeout(tm); el.remove(); if (full || now() - t0 > 60000) { const was = hOkDay('breath'); hSet('breath', (hVal('breath') || 0) + 1); render(); if (!was) celebrate('breath'); else toast('أحسنت 🫧 جلسة هدوء مكتملة'); } };
  el.querySelector('#brstop').onclick = () => done(false); tm = setTimeout(step, 800);
}
// ---------- أذكار الصباح (من حصن المسلم): المس الذكر لكل مرة، ويمتلئ القلب بالأخضر حتى يكتمل
const ADHKAR = [
  ['أعوذ بالله من الشيطان الرجيم: الله لا إله إلا هو الحي القيوم لا تأخذه سنة ولا نوم له ما في السماوات وما في الأرض من ذا الذي يشفع عنده إلا بإذنه يعلم ما بين أيديهم وما خلفهم ولا يحيطون بشيء من علمه إلا بما شاء وسع كرسيه السماوات والأرض ولا يئوده حفظهما وهو العلي العظيم', 1, 'آية الكرسي'],
  ['بسم الله الرحمن الرحيم: قل هو الله أحد، الله الصمد، لم يلد ولم يولد، ولم يكن له كفوا أحد', 3, 'سورة الإخلاص'],
  ['بسم الله الرحمن الرحيم: قل أعوذ برب الفلق، من شر ما خلق، ومن شر غاسق إذا وقب، ومن شر النفاثات في العقد، ومن شر حاسد إذا حسد', 3, 'سورة الفلق'],
  ['بسم الله الرحمن الرحيم: قل أعوذ برب الناس، ملك الناس، إله الناس، من شر الوسواس الخناس، الذي يوسوس في صدور الناس، من الجنة والناس', 3, 'سورة الناس'],
  ['أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، رب أسألك خير ما في هذا اليوم وخير ما بعده، وأعوذ بك من شر ما في هذا اليوم وشر ما بعده، رب أعوذ بك من الكسل وسوء الكبر، رب أعوذ بك من عذاب في النار وعذاب في القبر', 1],
  ['اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك علي، وأبوء بذنبي فاغفر لي فإنه لا يغفر الذنوب إلا أنت', 1, 'سيد الاستغفار'],
  ['اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور', 1],
  ['أصبحنا على فطرة الإسلام، وعلى كلمة الإخلاص، وعلى دين نبينا محمد صلى الله عليه وسلم، وعلى ملة أبينا إبراهيم حنيفا مسلما وما كان من المشركين', 1],
  ['اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري، لا إله إلا أنت. اللهم إني أعوذ بك من الكفر والفقر، وأعوذ بك من عذاب القبر، لا إله إلا أنت', 3],
  ['بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم', 3],
  ['رضيت بالله ربا، وبالإسلام دينا، وبمحمد صلى الله عليه وسلم نبيا', 3],
  ['يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله، ولا تكلني إلى نفسي طرفة عين', 1],
  ['حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم', 7],
  ['سبحان الله وبحمده عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته', 3],
  ['لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 10],
  ['اللهم صل وسلم على نبينا محمد', 10],
  ['سبحان الله وبحمده', 100],
  ['أستغفر الله وأتوب إليه', 100]
];
const ADHKAR_PM = [          // أذكار المساء من «حصن المسلم» (مسودة تحتاج مراجعة المالك): المشتركة مع الصباح تعاد استعمالها حرفياً
  ADHKAR[0], ADHKAR[1], ADHKAR[2], ADHKAR[3],
  ['أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، رب أسألك خير ما في هذه الليلة وخير ما بعدها، وأعوذ بك من شر ما في هذه الليلة وشر ما بعدها، رب أعوذ بك من الكسل وسوء الكبر، رب أعوذ بك من عذاب في النار وعذاب في القبر', 1],
  ADHKAR[5],
  ['اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير', 1],
  ['أمسينا على فطرة الإسلام، وعلى كلمة الإخلاص، وعلى دين نبينا محمد صلى الله عليه وسلم، وعلى ملة أبينا إبراهيم حنيفا مسلما وما كان من المشركين', 1],
  ADHKAR[8], ADHKAR[9], ADHKAR[10],
  ['اللهم إني أمسيت أشهدك، وأشهد حملة عرشك، وملائكتك، وجميع خلقك، أنك أنت الله لا إله إلا أنت وحدك لا شريك لك، وأن محمدا عبدك ورسولك', 4],
  ['اللهم ما أمسى بي من نعمة أو بأحد من خلقك فمنك وحدك لا شريك لك، فلك الحمد ولك الشكر', 1],
  ['أعوذ بكلمات الله التامات من شر ما خلق', 3],
  ADHKAR[11], ADHKAR[12], ADHKAR[14], ADHKAR[15], ADHKAR[16], ADHKAR[17]
];
const ADH_TOTAL = ADHKAR.reduce((a, x) => a + x[1], 0), ADH_PM_TOTAL = ADHKAR_PM.reduce((a, x) => a + x[1], 0);
const adhList = (id) => id === 'adhkarPm' ? ADHKAR_PM : ADHKAR, adhTotal = (id) => id === 'adhkarPm' ? ADH_PM_TOTAL : ADH_TOTAL;
function adhDone(v, id) { const L = adhList(id); return (v && v.c || []).reduce((a, n, i) => a + Math.min(n || 0, L[i] ? L[i][1] : 0), 0); }
function heartSvg(p, big, pm) {
  const id = 'hc' + Math.round(p * 1000) + (big ? 'b' : '') + (pm ? 'p' : ''), y = 6 + 88 * (1 - Math.min(1, p)), d = 'M50 88 C20 66 4 50 4 30 C4 15 16 5 29 5 C39 5 46 11 50 18 C54 11 61 5 71 5 C84 5 96 15 96 30 C96 50 80 66 50 88Z';
  return '<svg viewBox="0 0 100 94" class="heart' + (p >= 1 ? ' full' : '') + '" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + d + '"/></clipPath><linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (pm ? '#b9b2ff' : '#8ff0b8') + '"/><stop offset="1" stop-color="' + (pm ? '#6a5fd6' : '#1fa463') + '"/></linearGradient></defs>'
    + '<path d="' + d + '" fill="rgba(255,255,255,.07)"/><g clip-path="url(#' + id + ')"><rect class="hf" x="0" y="' + y.toFixed(1) + '" width="100" height="100" fill="url(#' + id + 'g)"/>' + (p > 0 && p < 1 ? '<path class="hwave" d="M-10 ' + y.toFixed(1) + ' q15 -5 30 0 t30 0 t30 0 t30 0 v6 h-120z" fill="' + (pm ? '#b9b2ff' : '#8ff0b8') + '" opacity=".6"/>' : '') + '</g><path d="' + d + '" fill="none" stroke="' + (p >= 1 ? '#6fe3a9' : 'rgba(111,227,169,.6)') + '" stroke-width="3"/></svg>';
}
function adhOpen(hid) {                                 // 0.61: أذكار «عاداتي» بنظام السبحة (شاشة التحدي نفسها): ذكر واحد في كل مرة، حبّات تضيء، ويبدأ من أول ذكر لم يكتمل
  hid = hid === 'adhkarPm' ? 'adhkarPm' : 'adhkar'; const L = adhList(hid), v = hVal(hid) || { c: [] }; let i = L.findIndex((a, j) => (v.c[j] || 0) < a[1]); if (i < 0) i = 0;
  sheet = null; V.az = { k: hid === 'adhkarPm' ? 'pm' : 'am', i, c: v.c[i] || 0, hb: hid }; render();
}
// ---------- المنبّه (0.40): التذكير يظهر على الشاشة كمنبّه بتصميم الثيم، لا إشعاراً فقط — رنّة هادئة واهتزاز و«تم» و«غفوة 10 دقائق».
// يظهر: عند حلول الوقت والتطبيق مفتوح، أو عند لمس إشعار التذكير. (التطبيق المغلق والجوال مقفل: إشعار ثابت يهتز فقط — الرنين فوق القفل يحتاج تطبيقاً أصلياً.)
const ALM_T = {
  water: ['glass', 'وقت كوب ماء', 'اشرب كوباً الآن ثم سجّله بلمسة.', 'تم، شربت'], meal: ['utensils', 'حان وقت وجبتك', 'افتح خطتك وعلّم ما تأكله.', 'افتح خطتي'],
  adhAm: ['sun', 'أذكار الصباح', 'ابدأ يومك بذكر الله.', 'ابدأ الأذكار'], adhPm: ['moon', 'أذكار المساء', 'حصّن مساءك بذكر الله.', 'ابدأ الأذكار'], med: ['pill', 'موعد دوائك', 'خذ دواءك أو مكمّلك في موعده.', 'أخذته'], wh: ['sparkle', 'عجلة رسالة اليوم', 'عجلتك جاهزة: لفّها لتلقي رسالتك.', 'افتح العجلة']
};
ALM_T.wpre = ['glass', 'كوبان ماء قبل وجبتك', 'وجبتك بعد ربع ساعة: اشرب كوبين الآن لتنظيم شهيتك.', 'تم، شربتهما'];
ALM_T.mq = ['trend', 'موعد قياسك الأسبوعي', 'الوزن على الريق (والخصر اختياري): دقيقة واحدة.', 'قِس الآن']; ALM_T.bd = ['camera', 'صورة التقدم الشهرية', 'صورة واحدة كل شهر تريك الفرق الذي لا يظهر في الميزان.', 'التقط الصورة'];
ALM_T.appt = ['cal', 'موعد متابعتك', 'مع أخصائيك', 'أكّد حضوري'];      // 2.24 منبّه ذهبي مختلف عن باقي التذكيرات
const ALM = { fired: {}, snz: 0, snd: 0, ctx: null };
const almIcon = (t) => t === 'pill' ? '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-35 12 12)"><rect x="2" y="7.5" width="20" height="9" rx="4.5"/><path d="M12 7.5v9"/></g></svg>' : I(t);
const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function almStop() { clearInterval(ALM.snd); ALM.snd = 0; }
function almChime(zn) {                                  // رنّة من ثلاث نغمات هادئة (WebAudio بلا ملفات)، تتكرر كل 6 ثوانٍ حتى 5 مرات؛ 2.24 «نغمة زنها» الصاعدة لموعد المتابعة
  if (S && S.rem && S.rem.sound === false) return; let n = 0;
  const once = () => { try { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = ALM.ctx || (ALM.ctx = new A()); if (c.state === 'suspended') c.resume(); (zn ? [1046.5, 1318.51, 1567.98, 2093] : [659.25, 783.99, 987.77]).forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * (zn ? 0.14 : 0.2); o.type = zn && i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.75); }); } catch (e) { } if (++n >= 5) almStop(); };
  almStop(); once(); ALM.snd = setInterval(once, 6000);
}
function almShow(items) {
  items = (items || []).filter((x) => ALM_T[x.t]); if (!items.length || !S) return; const old = document.getElementById('alm'); if (old) old.remove(); almStop(); clearTimeout(ALM.snz);
  const lead = items[0], T = ALM_T[lead.t], m = lead.m != null ? lead.m : new Date().getHours() * 60 + new Date().getMinutes(), more = items.slice(1).map((x) => ALM_T[x.t][1] + (x.label ? ' — ' + x.label : '')).join(' • ');
  const el = document.createElement('div'); el.id = 'alm'; el.className = 'alm alm-' + lead.t; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', T[1]);
  el._items = items;
  if (lead.t === 'appt') {                              // 2.24 موعد المتابعة: بطاقة ذهبية — اليوم والساعة بخط كبير، «أكّد حضوري» و«محتاج أغيّر»
    const tdy = dkey(new Date()), tmr = dkey(new Date(now() + 864e5)), dd = lead.ad || '', when = dd === tdy ? 'النهارده' : dd === tmr ? 'بكرة' : dd ? new Date(dd + 'T12:00').toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }) : '', cf = (S.apConf || {})[lead.id];
    el.className = 'alm alm-appt';
    el.innerHTML = '<div class="alm-rings" aria-hidden="true"><i></i><i></i><i></i></div><div class="alm-card"><span class="alm-tag">⏰ تذكير موعد</span><div class="alm-ic" aria-hidden="true">' + I('cal') + '</div><div class="alm-when">' + esc(when) + '</div><div class="alm-time">' + esc(hm12(lead.at || '')) + '</div><h1>موعد متابعتك مع أخصائيك' + (S.dname ? ' ' + esc(S.dname) : '') + '</h1><p>' + esc(lead.label && lead.label.indexOf('•') > 0 ? lead.label.split('•')[1].trim() : 'جهّز وزنك وأسئلتك') + '</p>'
      + '<div class="alm-act">' + (cf === 'ok' ? '<p class="alm-ok">✓ أكّدت حضورك</p><button class="btn full" data-alm="close">تمام</button>' : '<button class="btn full" data-alm="close" data-act="apOk" data-v="' + esc(lead.id || '') + '">أكّد حضوري</button>') + '<div class="alm-two"><button class="btn sec" data-alm="close" data-act="apAsk" data-k="chg" data-v="' + esc(lead.id || '') + '">أأجّل / أعتذر</button><button class="btn sec" data-alm="close">لاحقاً</button></div></div></div>';
    document.body.appendChild(el); if (navigator.vibrate) try { navigator.vibrate([150, 80, 150, 80, 150, 400, 600]); } catch (e) { } almChime(1); return;
  }
  el.innerHTML = '<div class="alm-rings" aria-hidden="true"><i></i><i></i><i></i></div><div class="alm-card"><div class="alm-ic" aria-hidden="true">' + almIcon(T[0]) + '</div><div class="alm-time" aria-hidden="true">' + hhmm(m) + '</div><h1>' + T[1] + (lead.label ? ' — ' + esc(lead.label) : '') + '</h1><p>' + T[2] + '</p>' + (more ? '<p class="alm-more">ومعها: ' + esc(more) + '</p>' : '')
    + '<div class="alm-act"><button class="btn full" data-alm="done">' + T[3] + '</button><div class="alm-two">' + (lead.t === 'mq' || lead.t === 'bd' ? '<button class="btn sec" data-alm="post">تأجيل…</button>' : '<button class="btn sec" data-alm="snooze">غفوة 10 دقائق</button>') + '<button class="btn sec" data-alm="close">لاحقاً</button></div></div></div>';
  document.body.appendChild(el); if (navigator.vibrate) try { navigator.vibrate([300, 120, 300, 120, 500]); } catch (e) { } almChime();
  const b = el.querySelector('[data-alm="done"]'); if (b && !('ontouchstart' in window)) try { b.focus({ preventScroll: true }); } catch (e) { }
}
function almDone(items) {                              // «تم»: ينفّذ فعل التذكير الأول: ماء ← كوب جديد، دواء ← عادة الدواء، أذكار ← فتحها، وجبة ← الخطة
  const x = items[0]; if (!x || !S) return;
  if (x.t === 'water') { const L = dl(TODAY), k = Math.max(1, +x.n || 1); L.water = Math.min(24, (L.water || 0) + k); queueLog(dkey(new Date())); save(); toast(k > 1 ? '💧 سُجّل ' + k + ' أكواب ماء' : '💧 سُجّل كوب ماء'); }
  else if (x.t === 'wpre') { const L = dl(TODAY); L.wp = L.wp || {}; if (!L.wp[x.si]) { L.wp[x.si] = 1; L.water = Math.min(24, (L.water || 0) + 2); queueLog(dkey(new Date())); save(); } toast('💧 سُجّل كوبا ما قبل ' + (x.label || 'الوجبة')); }
  else if (x.t === 'med') { if (!Array.isArray(S.habits)) S.habits = ['water']; if (S.habits.indexOf('meds') < 0) S.habits.push('meds'); hSet('meds', 1); save(); toast('💊 سُجّل التزامك بالدواء'); }
  else if (x.t === 'meal') { S.tab = 'plan'; S.day = TODAY; }
  else if (x.t === 'mq') { V.wk = 1; V.wkD = {}; }
  else if (x.t === 'bd') { V.bd = 1; V.bdD = {}; }
  else if (x.t === 'wh') { S.tab = 'today'; WHL.shown = true; setTimeout(() => { const w = whs(); if (w.day === dkey(new Date()) && w.cat >= 0) whOpen('card'); else if (whx() && whCats().length) whOpen('wheel'); }, 150); }
  render(); if (x.t === 'adhAm') adhOpen('adhkar'); else if (x.t === 'adhPm') adhOpen('adhkarPm');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-alm]'); if (!b) return; const el = document.getElementById('alm'); if (!el) return; const items = el._items || [], k = b.dataset.alm;
  almStop(); el.classList.add('alm-out'); setTimeout(() => el.remove(), 260);
  if (k === 'done') almDone(items); else if (k === 'post') { const x = items[0]; V.post = { k: x && x.t === 'bd' ? 'b' : 'w', when: 1, why: '' }; sheet = { t: 'post' }; render(); } else if (k === 'snooze') { clearTimeout(ALM.snz); ALM.snz = setTimeout(() => almShow(items), 10 * 60000); toast('سنذكّرك بعد 10 دقائق'); }
});
function almFire(items) { const fresh = items.filter((x) => { const k = x.t + '|' + x.m, last = ALM.fired[k]; if (last && now() - last < 20 * 60000) return false; ALM.fired[k] = now(); return true; }); if (fresh.length) almShow(fresh); }
function almTick() {                                   // التطبيق مفتوح: يتحقق كل 20 ثانية من حلول وقت تذكير (لا يعتمد على وصول الإشعار)
  if (!S || !S.cid || V.screen !== '' || document.getElementById('alm')) return; const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); const dk0 = dkey(d), hit = remItems().filter((x) => x.m === m && (!x.d || x.d === dk0)); if (hit.length) almFire(hit.map((x) => Object.assign({ m: x.m }, x)));
}
async function almCheck() {                            // لُمس إشعار تذكير والتطبيق مغلق: عامل الخدمة حفظ البنود هنا، فتظهر بعد فتح الرمز
  try { if (!('caches' in window)) return; const c = await caches.open('hissati-rem'), r = await c.match('/alarm'); if (!r) return; const j = await r.json(); await c.delete('/alarm'); if (j && j.items && now() - (j.at || 0) < 30 * 60000) almShow(j.items.map((x) => Object.assign({}, x))); } catch (e) { }
}
setInterval(almTick, 20000);
// ---------- احتفال مختلف عند إنجاز كل عادة (طبقة مستقلة تُغلق باللمس أو بعد ثوانٍ)
const CHEER = {
  adhkar: { fx: '🤍', t: 'اكتملت أذكار الصباح', m: 'كل ذكرٍ يجعلك في مقربة من ربك، وخطوةٌ تخطوها نحو الجنة. حفظك الله في يومك.' },
  water: { fx: '💧', t: 'ارتويت اليوم!', m: 'جسمك ممتنّ لك: الماء ينعش خلاياك ويصفّي ذهنك ويُبعد الجوع الكاذب.' },
  steps: { fx: '👣', t: '8 آلاف خطوة!', m: 'كل خطوة تقوّي قلبك. أنت اليوم أنشط من أمس.' },
  sleep: { fx: '✨', t: 'نوم هانئ', m: 'نومك الكافي يوازن هرمونات الجوع ويمنحك طاقة يومك.' },
  veg: { fx: '🍎', t: 'صحنك قوس قزح!', m: 'خمس حصص ملوّنة = ألياف تُشبعك وفيتامينات تحميك.' },
  sugar: { fx: '🔥', t: 'يوم بلا سكر!', m: 'إرادتك أقوى من الرغبة. حافظ على سلسلتك.' },
  move: { fx: '⚡', t: 'بطاريتك مشحونة!', m: '30 دقيقة حركة اليوم — جسمك يحرق أفضل ومزاجك أجمل.' },
  breath: { fx: '🫧', t: 'هدوءك قوّتك', m: 'دقيقتان من الهدوء تخفضان التوتر والأكل العاطفي.' },
  mindful: { fx: '🍽', t: 'أكلت بوعي', m: 'أعطيت الشبع وقته واستمتعت بطعامك — هذا سرّ الأكل الأقل.' },
  kitchen: { fx: '🌙', t: 'المطبخ مغلق', m: 'هضم أريح ونوم أعمق الليلة. أحسنت!' },
  first: { fx: '💧', t: 'بدأت سلسلتك: يوم 1 🔥', m: 'أول كوب… وأول خطوة. كل يوم تكمله يقوّي سلسلتك، وأخصائيك معك.' },
  adhkarPm: { fx: '💜', t: 'اكتملت أذكار المساء', m: 'ختمتَ يومك بذكر الله، فبِتْ مطمئناً. حفظك الله وتولّاك.' },
  social: { fx: '📵', t: 'يوم بلا تشتّت', m: 'استعدتَ وقتك وتركيزك. كل يوم تكسبه يقوّي سلسلتك.' },
  sunset: { fx: '🌙', t: 'مساء هادئ', m: 'أطفأتَ الشاشات فمهّدتَ لنوم أعمق. تصبح على خير.' },
  gratitude: { fx: '🌸', t: 'قلب ممتنّ', m: 'ثلاث نعم تذكّرتها اليوم… ومن شكر زاده الله.' },
  sunlight: { fx: '☀️', t: 'صباح مُشرق', m: 'ضوء الصباح يضبط ساعتك الداخلية — نومك وطاقتك يشكرانك.' },
  breaks: { fx: '⏱', t: 'جسم نشيط', m: 'حرّكتَ جسمك على مدار يومك. الحركة القليلة المتكررة تصنع فرقاً.' },
  reading: { fx: '📖', t: 'ختمتَ يومك بهدوء', m: 'دقائق من القراءة تغذّي عقلك وروحك. استمر.' },
  meds: { fx: '💊', t: 'التزام ممتاز', m: 'دواؤك في موعده هو أساس خطتك. بارك الله في صحتك.' },
  stretch: { fx: '🧘', t: 'جسم مرن', m: 'تمدّدتَ فارتاح ظهرك ورقبتك. استمر على هذه العادة.' },
  postwalk: { fx: '🚶', t: 'خطوات بعد الأكل', m: 'مشيتَ بعد وجبتك فهضمتَ أريح وسكّرك أهدأ. أحسنت!' }
};
function celebrate(id) {
  const c = CHEER[id]; if (!c) return; const old = document.getElementById('cel'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'cel'; el.className = 'cel cel-' + id; const st = HB(id) ? hStreak(id) : 0;
  el.innerHTML = '<div class="fx">' + Array.from({ length: 18 }, (_, i) => '<i style="--y:' + ((i * 53) % 90) + ';left:' + ((i * 37) % 100) + '%;animation-delay:' + ((i % 6) * 0.18).toFixed(2) + 's;font-size:' + (18 + (i * 7) % 18) + 'px">' + c.fx + '</i>').join('') + '</div>'
    + '<div class="celc">' + (id === 'adhkar' || id === 'adhkarPm' ? '<div class="adheart pulse">' + heartSvg(1, 1, id === 'adhkarPm') + '</div>' : ZZ_ON() ? '<div class="celi zzart">' + Zizo.svg({ prop: id === 'water' ? 'water' : 'trophy', eyes: 'happy', mouth: 'laugh', anim: 'dance', sparkle: 1 }) + '</div>' : '<div class="celi">' + (HB(id) ? HB(id).ic : c.fx) + '</div>') + '<h2>' + c.t + '</h2><p>' + c.m + '</p>' + (st > 1 ? '<span class="hbs">🔥 ' + st + ' أيام متتالية</span>' : '') + '<small>المس للمتابعة</small></div>';
  el.onclick = () => el.remove(); document.body.appendChild(el); if (navigator.vibrate) try { navigator.vibrate([30, 60, 30]); } catch (x) { } setTimeout(() => el.remove(), 6000);
}
// ---------- التحديات الأسبوعية من أخصائيك وشهادات التقدير («إنجازاتي»)
const CHG = { water: ['💧', 'شرب الماء', 'أكواب'], plan: ['✅', 'الالتزام بالخطة', '%'], steps: ['🚶', 'المشي', 'خطوة'], sleep: ['😴', 'النوم', 'ساعات'], veg: ['🥗', 'خضار وفاكهة', 'حصص'], sugar: ['🍬', 'بلا سكر مضاف', ''], move: ['⚡', 'النشاط البدني', 'دقيقة'], breath: ['🫧', 'التنفّس', 'جلسة'], mindful: ['🍽', 'أكل بوعي', 'وجبة'], kitchen: ['🌙', 'المطبخ مغلق ليلاً', ''], coffee: ['☕', 'الكافيين', 'أكواب كحد أقصى'], adhkar: ['📿', 'أذكار الصباح', ''], adhkarPm: ['🌙', 'أذكار المساء', ''], social: ['📵', 'استراحة من السوشيال ميديا', ''], sunset: ['📴', 'شاشات مطفأة قبل النوم', ''], gratitude: ['🌸', 'امتنان', 'نعم'], sunlight: ['☀️', 'شمس الصباح', 'دقيقة'], breaks: ['⏱', 'حركة كل ساعة', 'مرات'], reading: ['📖', 'قراءة أو وِرد', 'دقيقة'], meds: ['💊', 'الدواء في موعده', ''], stretch: ['🧘', 'تمدّد وإطالة', 'دقيقة'], postwalk: ['🚶‍♀️', 'مشي بعد الوجبة', 'مرة'] };
const PHRASES = ['الإنجاز العظيم يبدأ بخطوة صغيرة، وأنت خطوت خطوات ثابتة.', 'التزامك اليوم هو صحتك غداً — فخورون بك!', 'العادات الصغيرة المتكررة تصنع نتائج كبيرة.', 'أثبتَّ أن الإرادة أقوى من الأعذار.', 'جسمك يشكرك على كل اختيار صحي اتخذته.', 'استمر… فأفضل نسخة منك في الطريق.'];
const nDays = (n) => n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n + (n <= 10 ? ' أيام' : ' يوماً');
const addD = (k, n) => { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return dkey(d); };
function planPct(k) { const L = S.log[k]; if (!L || !S.plan) return null; const day = S.plan[new Date(k + 'T12:00').getDay() % S.plan.length]; let n = 0, done = 0; day.slots.forEach((s, si) => s.lines.forEach((l, li) => { n++; if (L.ck[si + '_' + li]) done++; })); return n ? done / n * 100 : null; }
function gOk(g, k) {
  const L = S.log[k]; if (!L) return false; const v = g.h === 'water' ? L.water : g.h === 'plan' ? planPct(k) : (L.h || {})[g.h]; if (v == null) return false;
  if (g.h === 'sugar' || g.h === 'kitchen' || g.h === 'social' || g.h === 'sunset' || g.h === 'meds') return v === 1; if (g.h === 'mindful') return (v || []).length >= g.v; if (g.h === 'coffee') return v <= g.v; if (g.h === 'adhkar') return adhDone(v) >= ADH_TOTAL; if (g.h === 'adhkarPm') return adhDone(v, 'adhkarPm') >= ADH_PM_TOTAL; return +v >= +g.v;
}
function gTxt(g) { const m = CHG[g.h] || ['', g.h, '']; return m[0] + ' ' + m[1] + (m[2] ? ' ' + Number(g.v).toLocaleString('en') + ' ' + m[2] : ''); }
function chIdx() { if (!S.chal) return -1; return Math.floor((new Date(dkey(new Date()) + 'T12:00') - new Date(S.chal.start + 'T12:00')) / 864e5 / 7); }
function chProg(wi) { const w = S.chal.weeks[wi], s = addD(S.chal.start, wi * 7), today = dkey(new Date()); return w.goals.map((g) => { let n = 0; for (let i = 0; i < 7; i++) { const k = addD(s, i); if (k <= today && gOk(g, k)) n++; } return n; }); }
function chHas(w) { return (S.ach || []).some((a) => a.pid === S.chal.id && a.w === w); }
function chalCheck() {
  if (!S || !S.chal || !S.plan) return; const ix = Math.min(chIdx(), S.chal.weeks.length - 1); let got = null;
  for (let wi = 0; wi <= ix; wi++) { if (chHas(wi + 1)) continue; const w = S.chal.weeks[wi], p = chProg(wi); if (w.goals.length && w.goals.every((g, gi) => p[gi] >= g.d)) got = achieve(wi + 1, w.title, w.goals.map((g, gi) => gTxt(g) + ' • ' + nDays(p[gi]))); }
  if (S.chal.weeks.length > 1 && !chHas(99) && S.chal.weeks.every((w, i) => chHas(i + 1))) got = achieve(99, 'برنامج التحديات الصحية (' + S.chal.weeks.length + ' أسابيع)', S.chal.weeks.map((w, i) => '🏅 الأسبوع ' + (i + 1) + ': ' + w.title));
  if (got) setTimeout(() => celebrateAch(got), 80);
}
function achieve(w, title, lines) {
  const id = 'a' + now().toString(36) + w, c = { id, pid: S.chal.id, w, title, lines, at: now(), name: String(S.p.name || '').trim(), sex: S.p.sex, dname: S.chal.dname || S.dname, clinic: S.chal.clinic || '', phrase: PHRASES[(now() + w) % PHRASES.length] };
  S.ach = (S.ach || []).concat([c]); send({ t: 'ach', id: S.chal.id, w, title }); save(); return c;
}
function chalCard() {
  if (!S.chal) return ''; const ix = chIdx(), W = S.chal.weeks;
  if (ix < 0) return '<section class="card chal"><div class="chh"><span class="trophy">🏆</span><div><small>تحدٍّ من ' + esc(S.chal.dname || S.dname) + '</small><h3>يبدأ ' + esc(S.chal.start) + '</h3></div></div><p class="dim">' + esc(W[0].title) + ' — استعد!</p></section>';
  if (ix >= W.length) return '<section class="card chal fin"><div class="chh"><span class="trophy">🏆</span><div><small>انتهى البرنامج</small><h3>' + (S.ach || []).filter((a) => a.pid === S.chal.id && a.w < 99).length + ' من ' + W.length + ' أسابيع منجزة</h3></div></div><button class="btn sm" data-act="achs">' + I('sparkle') + ' إنجازاتي وشهاداتي</button></section>';
  const w = W[ix], p = chProg(ix), left = 7 - ((Math.floor((new Date(dkey(new Date()) + 'T12:00') - new Date(S.chal.start + 'T12:00')) / 864e5)) % 7), won = chHas(ix + 1);
  return '<section class="card chal' + (won ? ' won' : '') + '"><div class="chh"><span class="trophy">' + (won ? '🏅' : '🏆') + '</span><div><small>تحدي الأسبوع ' + (ix + 1) + (W.length > 1 ? ' من ' + W.length : '') + '</small><h3>' + esc(w.title) + '</h3></div><span class="dleft">' + (won ? 'أنجزته ✓' : 'باقي ' + left + (left === 1 ? ' يوم' : ' أيام')) + '</span></div>' + (w.msg ? '<p class="dim">' + esc(w.msg) + '</p>' : '')
    + w.goals.map((g, gi) => '<div class="chg' + (p[gi] >= g.d ? ' ok' : '') + '"><span>' + esc(gTxt(g)) + '</span><span class="dots">' + Array.from({ length: g.d }, (_, i) => '<i class="' + (i < p[gi] ? 'on' : '') + '"></i>').join('') + '</span><b>' + Math.min(p[gi], g.d) + '/' + g.d + '</b></div>').join('')
    + (won ? '<button class="btn sm" data-act="cert" data-v="' + esc(((S.ach || []).find((a) => a.pid === S.chal.id && a.w === ix + 1) || {}).id || '') + '">' + I('sparkle') + ' شهادتي</button>' : '') + '</section>';
}
function achStats() {
  let days = 0, water = 0, steps = 0, best = 0; Object.keys(S.log).forEach((k) => { const L = S.log[k]; water += (L.water || 0) * CUP; steps += +((L.h || {}).steps || 0); if (Object.keys(L.h || {}).length || L.water) days++; });
  HABITS.forEach((h) => { if (hList().indexOf(h.id) >= 0) best = Math.max(best, hStreak(h.id)); });
  return [['🏅', (S.ach || []).length, 'شهادة'], ['📅', days, 'يوماً تابعت فيه'], ['💧', Math.round(water), 'لتر ماء'], ['🚶', steps >= 1000 ? Math.round(steps / 1000) + ' ألف' : steps, 'خطوة'], ['🔥', best, 'أطول سلسلة الآن']];
}
function achSheet() {
  const L = (S.ach || []).slice().reverse();
  return '<div class="astats">' + achStats().map((s) => '<div><span>' + s[0] + '</span><b>' + s[1] + '</b><small>' + s[2] + '</small></div>').join('') + '</div>'
    + (L.length ? '<div class="clist">' + L.map((a) => '<button class="cthumb" data-act="cert" data-v="' + a.id + '"><img data-cert="' + a.id + '" alt="شهادة"><span><b>' + (a.w === 99 ? '🏆 البرنامج كاملاً' : a.w === 97 ? 'تحدي الخمس' : 'الأسبوع ' + a.w) + '</b><small>' + esc(a.title) + ' • ' + new Date(a.at).toLocaleDateString('ar') + '</small></span></button>').join('') + '</div>'
      : '<div class="empty"><div class="ei">🏅</div><p class="dim">' + (S.chal ? 'أتمّ أهداف تحدي هذا الأسبوع لتحصل على أول شهادة تقدير باسمك.' : 'حين يرسل لك أخصائيك تحدياً أسبوعياً، تظهر هنا شهاداتك عند إتمامه.') + '</p></div>');
}
function certSheet() {                                // 0.60: «أخفِ أرقام العبادة» قبل المعاينة وقبل أي زر مشاركة، والمعاينة تتحدث فوراً
  const a = (S.ach || []).find((x) => x.id === sheet.v); if (!a) return '';
  const priv = a.w === 97 ? '<label class="certpriv"><input type="checkbox" data-act="khCertPriv" data-v="' + a.id + '"' + (a.hide ? ' checked' : '') + '><span>أخفِ أرقام الصلاة والقرآن والأذكار من الشهادة</span></label>' : '';
  return priv + '<img class="certbig" data-cert="' + a.id + '" alt="شهادة التقدير">' + (a.w === 97 ? '<button class="btn full" data-act="certdl" data-v="story">' + I('share') + ' صورة للمشاركة على مواقع التواصل</button>' : '') + '<div class="row">' + '<button class="btn sm" data-act="certdl" data-v="png">' + I('share') + ' صورة</button><button class="btn sm sec" data-act="certdl" data-v="pdf">PDF</button>' + (navigator.share ? '<button class="btn sm sec" data-act="certdl" data-v="share">مشاركة</button>' : '') + '</div><p class="dim">' + esc(a.phrase) + '</p>';
}
const CERT = {};
async function certCanvas(a) {
  if (a.w === 97) return khCertCanvas(a, 'l');                    // 0.58: شهادة «تحدي الخمس» بتصميمها الخاص
  try { await document.fonts.load('700 40px "Hissa Plex"'); await document.fonts.load('400 30px "Hissa Plex"'); } catch (e) { }
  const W = 1600, H = 1131, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), F = (w, s) => w + ' ' + s + 'px "Hissa Plex", "Segoe UI", Tahoma, sans-serif';
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#1f8a5b'); gr.addColorStop(.5, '#d4a72c'); gr.addColorStop(1, '#1f5fae'); g.strokeStyle = gr; g.lineWidth = 26; g.strokeRect(30, 30, W - 60, H - 60); g.lineWidth = 3; g.strokeStyle = '#d4a72c'; g.strokeRect(62, 62, W - 124, H - 124);
  [[62, 62], [W - 62, 62], [62, H - 62], [W - 62, H - 62]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fillStyle = '#d4a72c'; g.fill(); g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = '#fffdf6'; g.fill(); });
  g.globalAlpha = .06; g.font = F(700, 520); g.textAlign = 'center'; g.fillStyle = '#1f8a5b'; g.fillText(a.w === 99 ? '🏆' : '🏅', W / 2, H / 2 + 180); g.globalAlpha = 1;
  const logo = S.chLogo && S.chLogo[a.pid]; let y = 120;
  if (logo) { const im = new Image(); await new Promise((r) => { im.onload = r; im.onerror = r; im.src = logo; }); if (im.naturalWidth) { const k = Math.min(240 / im.naturalWidth, 120 / im.naturalHeight); g.drawImage(im, W / 2 - im.naturalWidth * k / 2, y, im.naturalWidth * k, im.naturalHeight * k); y += im.naturalHeight * k + 20; } }
  g.direction = 'rtl'; g.textAlign = 'center'; g.fillStyle = '#12305e'; g.font = F(700, 78); g.fillText('شهادة تقدير', W / 2, y + 70); y += 70;
  g.strokeStyle = '#d4a72c'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - 170, y + 24); g.lineTo(W / 2 + 170, y + 24); g.stroke();
  g.fillStyle = '#44506b'; g.font = F(400, 34); g.fillText('تُمنح هذه الشهادة ' + (a.sex === 'أنثى' ? 'للمتميّزة' : 'للمتميّز'), W / 2, y + 90);
  g.fillStyle = '#1f8a5b'; g.font = F(700, 92); g.fillText(a.name || 'بطل زنها', W / 2, y + 200);
  g.fillStyle = '#12305e'; g.font = F(400, 36); g.fillText((a.sex === 'أنثى' ? 'لإتمامها ' : 'لإتمامه ') + (a.w === 99 ? a.title + ' بنجاح' : a.w === 98 || a.w === 97 ? a.title : 'تحدي الأسبوع ' + a.w + ': «' + a.title + '»'), W / 2, y + 275);
  g.fillStyle = '#5b6680'; g.font = F(400, 26); const ln = a.lines.slice(0, 6), rows = [ln.slice(0, 3).join('    '), ln.slice(3).join('    ')].filter(Boolean); rows.forEach((r, i) => g.fillText(r, W / 2, y + 335 + i * 42));
  g.fillStyle = '#b8860b'; g.font = F(700, 38); g.fillText('“ ' + a.phrase + ' ”', W / 2, y + 335 + rows.length * 42 + 60);
  const by = H - 150; g.fillStyle = '#12305e'; g.font = F(700, 32); g.fillText(a.dname || 'أخصائي التغذية', W - 360, by); g.strokeStyle = '#9aa6c0'; g.lineWidth = 2; g.beginPath(); g.moveTo(W - 540, by + 22); g.lineTo(W - 180, by + 22); g.stroke();
  g.fillStyle = '#5b6680'; g.font = F(400, 24); g.fillText('أخصائي التغذية' + (a.clinic ? ' — ' + a.clinic : ''), W - 360, by + 60);
  g.fillStyle = '#12305e'; g.font = F(700, 30); g.fillText(new Date(a.at).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric' }), 360, by); g.beginPath(); g.moveTo(180, by + 22); g.lineTo(540, by + 22); g.stroke(); g.fillStyle = '#5b6680'; g.font = F(400, 24); g.fillText('التاريخ', 360, by + 60);
  g.fillStyle = '#9aa6c0'; g.font = F(400, 20); g.fillText('زنها • ' + (a.w === 99 ? 'برنامج التحديات الصحية' : a.w === 97 ? 'تحدي الخمس' : 'تحديات العادات الصحية'), W / 2, H - 88);
  return cv;
}
function certUrl(a) { return CERT[a.id] || (CERT[a.id] = certCanvas(a).then((cv) => cv.toDataURL('image/jpeg', 0.9))); }
function fillCerts() { document.querySelectorAll('img[data-cert]').forEach((im) => { const a = (S.ach || []).find((x) => x.id === im.dataset.cert); if (a) certUrl(a).then((u) => { im.src = u; }); }); }
function pdfFromJpeg(bytes, w, h) {                                // PDF بصفحة A4 أفقية فيها صورة الشهادة (بلا مكتبات)
  const te = new TextEncoder(), parts = [], offs = []; let len = 0; const add = (x) => { const b = typeof x === 'string' ? te.encode(x) : x; parts.push(b); len += b.length; }, obj = (n, s) => { offs[n] = len; add(n + ' 0 obj\n' + s + '\nendobj\n'); };
  add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  offs[4] = len; add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n'); add(bytes); add('\nendstream\nendobj\n');
  const cs = 'q 842 0 0 595 0 0 cm /Im0 Do Q'; obj(5, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
  const xo = len; add('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map((n) => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xo + '\n%%EOF');
  return new Blob(parts, { type: 'application/pdf' });
}
async function certDownload(kind) {
  const a = (S.ach || []).find((x) => x.id === sheet.v); if (!a) return; const url = await certUrl(a), bin = atob(url.split(',')[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  if (kind === 'story') {                                          // 0.58: صورة طولية 1080×1350 تناسب إنستجرام وفيسبوك وواتساب
    const cv = await khCertCanvas(a, 's'), sb = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.92)), fn = 'Zenha-Khams-' + dkey(new Date(a.at)) + '.jpg', f = new File([sb], fn, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'شهادة تحدي الخمس', text: 'أتممت #تحدي_الخمس على «زنها»' }); } catch (e) { } return; }
    const l = document.createElement('a'), ou = URL.createObjectURL(sb); l.href = ou; l.download = fn; l.style.display = 'none'; document.body.appendChild(l); l.click(); setTimeout(() => { l.remove(); URL.revokeObjectURL(ou); }, 4000); toast('نُزّلت صورة المشاركة'); return;
  }
  const base = 'Zenha-' + (a.w === 97 ? 'Khams' : 'Certificate-' + (a.w === 99 ? 'Program' : 'Week' + a.w)) + '-' + dkey(new Date(a.at)),        // اسم لاتيني: بعض المتصفحات تُسقط الأسماء العربية للملفات المنزّلة
    blob = kind === 'pdf' ? pdfFromJpeg(u8, 1600, 1131) : new Blob([u8], { type: 'image/jpeg' }), name = base + (kind === 'pdf' ? '.pdf' : '.jpg');
  if (kind === 'share') { try { await navigator.share({ files: [new File([u8], base + '.jpg', { type: 'image/jpeg' })], title: 'شهادة تقدير' }); } catch (e) { } return; }
  const l = document.createElement('a'), ou = URL.createObjectURL(blob); l.href = ou; l.download = name; l.style.display = 'none'; document.body.appendChild(l); l.click(); setTimeout(() => { l.remove(); URL.revokeObjectURL(ou); }, 4000); toast('نُزّلت الشهادة');
}
function celebrateAch(a) {
  const old = document.getElementById('cel'); if (old) old.remove(); const el = document.createElement('div'); el.id = 'cel'; el.className = 'cel cel-ach';
  el.innerHTML = '<div class="fx">' + Array.from({ length: 22 }, (_, i) => '<i style="left:' + ((i * 37) % 100) + '%;animation-delay:' + ((i % 7) * 0.2).toFixed(2) + 's;font-size:' + (18 + (i * 7) % 20) + 'px">' + ['🎉', '⭐', '🏅', '✨'][i % 4] + '</i>').join('') + '</div><div class="celc"><div class="celi">' + (a.w === 99 ? '🏆' : '🏅') + '</div><h2>' + (a.w === 99 ? 'أتممت البرنامج كاملاً!' : a.w === 97 ? 'أتممت تحدي الخمس!' : 'أتممت تحدي الأسبوع ' + a.w + '!') + '</h2><p>' + esc(a.phrase) + '</p><button class="btn" id="celcert">' + I('sparkle') + ' استلم شهادتك</button><small>المس خارج الزر للإغلاق</small></div>';
  el.onclick = (e) => { el.remove(); if (e.target.closest('#celcert')) { sheet = { t: 'cert', v: a.id }; render(); } }; document.body.appendChild(el);
}
// ---------- الأوراق السفلية
function sheetHtml() {
  if (!sheet) return '';
  let h = '', b = '';
  if (String(sheet.t).slice(0, 2) === 'kh') [h, b] = khSheet();
  else if (sheet.t === 'qkSetup') [h, b] = qkSetupSheet();
  else if (sheet.t === 'swap') {
    const [si, li] = sheet.k.split('_').map(Number), l = dayPlan(TODAY).slots[si].lines[li], no = foodsOf('no');
    const alts = (l[3] || []).filter((a) => !no.includes(a[0]));
    h = 'بدّل الصنف'; b = '<p class="dim">بدائل من نفس المجموعة ونفس الحصص، فتبقى خطتك متوازنة.</p><div class="opt" style="opacity:.7">' + I('utensils') + '<span>' + esc(lineT(l)) + ' <span class="dim">(الحالي)</span></span></div>'
      + alts.map((a) => '<button class="opt" data-act="doswap" data-v="' + esc(a[1]) + '">' + I('swap') + '<span>' + esc(a[1]) + '</span></button>').join('') + (dl(TODAY).sw[sheet.k] ? '<button class="btn sec" data-act="doswap" data-v="">رجوع إلى الأصلي</button>' : '');
  } else if (sheet.t === 'note') {
    const s = dayPlan(TODAY).slots[sheet.si];
    h = 'ملاحظة على ' + esc(s.name); b = '<div class="chips">' + ['أضفت شيئاً', 'أكلت كمية أقل', 'أكلت كمية أكثر', 'أكلت خارج البيت'].map((x) => '<button class="chip" data-act="qnote" data-v="' + x + '">' + x + '</button>').join('') + '</div>'
      + '<textarea class="inp" id="noteIn" placeholder="مثال: أضفت ملعقة عسل للشوفان">' + esc(dl(TODAY).note[sheet.si] || '') + '</textarea><button class="btn" data-act="savenote">حفظ الملاحظة</button><p class="dim">تصل ملاحظتك لأخصائيك مع متابعة اليوم.</p>';
  } else if (sheet.t === 'wex') { const r = wexSheet(sheet.k); h = r[0]; b = r[1];
  } else if (sheet.t === 'lib') { const r = libSheet(sheet.i); h = r[0]; b = r[1];
  } else if (sheet.t === 'shop') {
    const byG = {}; S.plan.forEach((d) => d.slots.forEach((s) => s.lines.forEach((l) => { const g = DATA.groups[l[0]] || 'أخرى'; (byG[g] = byG[g] || {}); byG[g][l[1]] = (byG[g][l[1]] || 0) + 1; })));
    h = 'قائمة تسوّق الأسبوع'; b = Object.keys(byG).map((g) => '<section class="card"><h3 style="margin-bottom:6px">' + esc(g) + '</h3><ul class="plist">' + Object.keys(byG[g]).map((n) => '<li>' + esc(n) + ' <span class="dim">× ' + byG[g][n] + '</span></li>').join('') + '</ul></section>').join('');
  } else if (sheet.t === 'health') {
    h = 'طلب تعديل الحالة الصحية'; b = '<p class="dim">يصل طلبك للأخصائي ليعتمده قبل أن يغيّر خطتك.</p><span class="lbl">الحالات</span>' + toggles('cond', DATA.conditions, sheet.cond).replace(/data-act="tog"/g, 'data-act="htog"') + '<span class="lbl">الحساسية</span>' + toggles('allg', DATA.allergens, sheet.allg).replace(/data-act="tog"/g, 'data-act="htog"') + '<button class="btn" data-act="sendhealth">أرسل للأخصائي</button>';
  } else if (sheet.t === 'xfer') {
    h = 'نقل حسابي'; b = sheet.busy ? '<div class="spin"></div><p class="dim" style="text-align:center">جارٍ تجهيز حسابك مشفّراً…</p>' : sheet.err ? '<p class="err">' + esc(sheet.err) + '</p>'
      : '<p class="mut">لنقل «زنها» إلى التطبيق المثبّت على الشاشة الرئيسية، أو إلى جوال جديد:</p><ol class="steps"><li>انسخ هذا الرمز</li><li>افتح «زنها» هناك واختر «لديّ حساب في متصفح أو جوال آخر»</li><li>ألصق الرمز واختر رمز دخول</li></ol>'
      + '<div class="xcode" dir="ltr">' + esc(sheet.code) + '</div><button class="btn" data-act="copyXfer">' + I('copy') + ' نسخ الرمز</button>'
      + '<p class="dim">الرمز صالح 15 دقيقة ولمرة واحدة، ويحمل مفتاح فك التشفير فلا ترسله لأحد. بعد النقل يُمسح الحساب من هنا تلقائياً.</p>';
  } else if (sheet.t === 'rcp') {
    const [d0, s0] = sheet.k.split('_').map(Number); h = esc(dayPlan(d0).slots[s0].meal); b = rcpSheet();
  } else if (sheet.t === 'mt') {
    h = I('clock') + ' مواعيد وجباتي'; b = mtSheet();
  } else if (sheet.t === 'post') {
    h = V.post && V.post.k === 'b' ? 'تأجيل الصورة الشهرية' : 'تأجيل قياس الأسبوع'; b = postSheet();
  } else if (sheet.t === 'achs') {
    h = 'إنجازاتي'; b = kzList() + achSheet();
  } else if (sheet.t === 'kz') {
    [h, b] = kzSheet();
  } else if (sheet.t === 'att') {
    h = 'إرفاق لأخصائيك'; b = attSheet();
  } else if (sheet.t === 'apr') {
    h = sheet.k === 'no' ? 'الاعتذار عن الموعد' : 'تأجيل الموعد'; b = aprSheet();
  } else if (sheet.t === 'cert') {
    h = 'شهادة التقدير'; b = certSheet();
  } else if (sheet.t === 'habits') {
    h = 'العادات'; b = habitsSheet();
  } else if (sheet.t === 'cm') {
    h = 'التعليقات'; b = cmSheet();
  } else if (sheet.t === 'daylog') {
    h = 'سجّل يومك'; b = dayLogCard(TODAY);
  } else if (sheet.t === 'wdg' || sheet.t === 'wdgLib' || sheet.t === 'wdgEdit') { [h, b] = wdgSheet();
  } else if (sheet.t === 'wait') {
    const L = waitItems(), x = sheet.k ? L.filter((q) => q.k === sheet.k) : sheet.all ? L : L.slice(2); h = sheet.k && x.length ? esc(x[0].t) : 'ينتظرك'; b = x.map((q) => q.html).join('') || '<p class="dim">لا شيء ينتظرك الآن.</p>';
  } else if (sheet.t === 'hb') {
    const ls = hList().filter((id) => id !== 'water'); h = 'عاداتي'; b = qkCard() + (hList().indexOf('water') >= 0 ? '<p class="dim">💧 الماء في بطاقة الالتزام أعلى «اليوم».</p>' : '') + ls.map(hCard).join('') + '<button class="btn sec" data-act="habits">' + I('plus') + ' العادات</button>';
  } else if (sheet.t === 'dr') {
    h = 'أخصائيك'; b = drCard();
  } else if (sheet.t === 'wipe') {
    h = 'حذف بياناتي من هذا الجوال'; b = wipeSheet();
  } else if (sheet.t === 'forgot') {
    h = 'نسيت رمز الدخول؟'; b = guestLocal() ? '<p class="mut">لا يمكن استرجاع الرمز، فهو لا يُحفظ عندنا ولا عند أحد. يمكنك أن تبدأ التحدي من جديد على هذا الجوال، وسيُحذف تقدّمك الحالي.</p><button class="btn sec full danger" data-act="wipe">ابدأ من جديد</button><button class="btn sec full" data-act="close">رجوع</button>' : '<p class="mut">لا يمكن استرجاع الرمز: بياناتك مشفّرة به على هذا الجوال ولا نسخة منها في أي مكان آخر.</p><p class="mut">اطلب من أخصائيك رابط دعوة جديداً، ثم احذف الحساب القديم من هنا وابدأ بالرابط الجديد. خطتك تبقى محفوظة لدى أخصائيك.</p><button class="btn sec" data-act="wipe" style="color:var(--coral)">حذف الحساب من هذا الجوال</button>';
  }
  return '<div class="sheet-bg" data-act="close"></div><div class="sheet" role="dialog" aria-label="' + h.replace(/<[^>]+>/g, '') + '"><div class="grab"></div><div class="sh"><h2>' + h + '</h2><button class="back" data-act="close" aria-label="إغلاق">' + I('x') + '</button></div><div class="sb">' + b + '</div></div>';
}

// ---------- المحادثة مع الأخصائي
const CLIENT_Q = ['عندي سؤال عن خطتي', 'لم أستطع الالتزام اليوم', 'أريد تبديل وجبة', 'أشعر بالجوع بين الوجبات'];
const hm = (ts) => { const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const zcN = () => (+S.unreadC || 0) + zcUnread();
function chatBtn() { return '<button class="chatbtn" data-act="chat">' + I('msg') + (S.grp && Object.keys(S.grp).length ? 'شات زنها' : 'راسل الأخصائي') + (zcN() ? '<span class="nb" aria-label="' + zcN() + ' رسائل جديدة">' + zcN() + '</span>' : '') + '</button>'; }
function bubbles() {
  let last = '', prev = null;
  return S.msgs.map((m) => {
    const mine = m.from === 'c', d = new Date(m.ts).toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'short' }), sep = d !== last ? '<span class="daysep">' + d + '</span>' : '', cont = !sep && prev && prev.from === m.from && m.ts - prev.ts < 120000; last = d; prev = m;
    if (m.del) return sep + '<div class="bub mdel' + (mine ? ' me' : '') + '">🚫 ' + (mine ? 'حذفت هذه الرسالة' : 'حُذفت هذه الرسالة') + '<div class="mt"><span>' + hm(m.ts) + '</span></div></div>';      // 1.09 الحذف للجميع
    const sel = mine && V.msel === m.ts;
    return sep + '<div class="bub' + (mine ? ' me' : '') + (cont ? ' cont' : '') + (sel ? ' sel' : '') + (m.sk || m.ski ? ' stk' : '') + '"' + (mine ? ' data-act="msel" data-v="' + m.ts + '" title="المس للحذف"' : '') + '>' + (m.ctx ? '<span class="cx">بخصوص: ' + esc(m.ctx) + '</span><br>' : '') + (m.sk || m.ski ? skImg(m, mine) : m.vo && window.HXV ? HXV.html(m.vo) : m.doc && window.HXD ? (m.pic || m.fl ? HXD.html(m.doc).replace('<b>🔬 فحص طبي</b>', m.fl ? '<b>📄 مستند</b>' : '<b>📷 صورة</b>') : HXD.html(m.doc)) : esc(m.t)) + (sel ? '<button class="mdelb" data-act="mdel" data-v="' + m.ts + '">🗑 حذف للجميع</button>' : '')
      + '<div class="mt"><span>' + hm(m.ts) + '</span>' + (mine ? '<span class="' + (m.read ? 'rd' : '') + '">' + (m.read ? '✓✓ قُرئت' : S.outbox.some((q) => q.t === 'msg' && q.ts === m.ts) ? '◷ بانتظار الإنترنت' : '✓ أُرسلت') + '</span>' : '') + '</div></div>';
  }).join('');
}
function skImg(m, mine) {                          // 1.12 ملصق جاهز (من الحزمة) أو ملصق صنعه أحد الطرفين
  if (m.ski) return '<img class="hxsk" src="' + m.ski + '" alt="ملصق">' + (!mine && !(S.myst || []).some((x) => x.img === m.ski) ? '<button class="link sksave" data-act="skSave" data-v="' + m.ts + '">＋ أضف لملصقاتي</button>' : '');
  if (window.HXST && HXST[m.sk]) return '<img class="hxsk" src="' + HXST[m.sk][2] + '" alt="' + esc(HXST[m.sk][1]) + '">';
  if (window.HXSK) HXSK.load(API, render); return '<span class="dim">🖼 ' + esc(m.t) + '</span>';
}
function skPanel() {
  const mine = (S.myst || []).map((x, i) => '<span class="skm"><button data-act="skMine" data-v="' + i + '" aria-label="ملصقي"><img src="' + x.img + '" alt=""></button><button class="skx" data-act="skDel" data-v="' + i + '" aria-label="حذف من ملصقاتي">✕</button></span>').join('');
  const pack = window.HXST ? Object.keys(HXST).filter((k) => HXST[k][0] === 'c' && (!HXST[k][3] || !S.p.sex || HXST[k][3] === (S.p.sex === 'ذكر' ? 'm' : 'f'))).map((k) => '<button data-act="sk" data-v="' + k + '" aria-label="' + esc(HXST[k][1]) + '"><img src="' + HXST[k][2] + '" alt="" loading="lazy"></button>').join('') : (HXSK.load(API, render), '<p class="dim" style="grid-column:1/-1">جارٍ تحميل الملصقات…</p>');
  return '<div class="skp" role="listbox" aria-label="الملصقات"><p class="skh">ملصقاتي</p><button class="sknew" data-act="skNew" aria-label="إنشاء ملصق من صورة">＋<small>ملصق من صورة</small></button>' + mine + '<p class="skh">ملصقات زنها</p>' + pack + '</div>';
}
function sendSki(img) { V.skp = 0; const m = { from: 'c', t: 'ملصق', ts: now(), ski: img }; S.msgs.push(m); S.msgs = S.msgs.slice(-300); return send({ t: 'msg', text: m.t, ski: img, ts: m.ts }).then(render); }
// 2.21 (طلب المالك): ميكروفون وإرسال بشكل صورته — دائرة نعناعية واحدة بأيقونة كحلية: ميكروفون والحقل فارغ، ورأس سهم «إرسال» بمجرد الكتابة (كما في «زنها Pro» 2.18)
const CZG = { mic: '<svg class="czg czg-mic" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.6" y="2.6" width="6.8" height="11.8" rx="3.4"/><path d="M18.6 10.9v.8a6.6 6.6 0 0 1-13.2 0v-.8"/><path d="M12 18.4v3.1"/></svg>', send: '<svg class="czg czg-send" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.8 11.7 18.3 4.6a.6.6 0 0 1 .85.78L16.2 12l2.95 6.62a.6.6 0 0 1-.85.78L4.8 12.3a.34.34 0 0 1 0-.6Z"/></svg>' };
// 2.22 (طلب المالك): تسجيل الصوت مثل واتساب — اضغط مطوّلاً على الميكروفون فيسجّل، وارفع إصبعك فيُرسل؛ اسحب بعيداً (80px) يُلغى، والضغط القصير (< 0.6 ث) يُلغى مع تلميح.
// لوحة المفاتيح (Enter/Space) تبقى بالطريقة القديمة: يبدأ التسجيل وزر الإرسال في الشريط. HXV نفسه بلا تغيير
let PTT = null;
function pttEnd(how) {
  const p = PTT; if (!p) return; PTT = null; window.__pttSw = Date.now();
  const fin = () => { if (how === 'send' && Date.now() - p.t0 >= 600) { const b = document.querySelector('[data-act="vsend"]'); if (b) { b.click(); return; } } HXV.stop(true); V.vrec = 0; render(); if (how === 'send') toast('اضغط مطوّلاً على الميكروفون للتسجيل، وارفع إصبعك للإرسال'); else if (how === 'move') toast('أُلغي التسجيل'); };
  if (p.ready) fin(); else p.go = fin;
}
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest && e.target.closest('[data-act="vrec"]'); if (!b || e.button > 0 || V.vrec || S.removed) return;
  e.preventDefault(); const p = PTT = { x: e.clientX, y: e.clientY, t0: Date.now(), ready: 0, go: null };
  ['pointerup', 'pointercancel', 'pointermove'].forEach((k) => b.addEventListener(k, (ev) => { if (PTT !== p) return; if (k === 'pointermove') { if (Math.abs(ev.clientX - p.x) > 80 || Math.abs(ev.clientY - p.y) > 80) pttEnd('move'); } else pttEnd(k === 'pointerup' ? 'send' : 'move'); }));   // iOS: الزر يُزال من الصفحة أثناء الضغط فتصله الأحداث وحده
  HXV.start((t) => { const el = $('#vrT'); if (el) el.textContent = t; }, () => { const x = document.querySelector('[data-act="vsend"]'); if (x) x.click(); PTT = null; })
    .then(() => { V.vrec = 1; render(); p.ready = 1; if (p.go) p.go(); }).catch((er) => { PTT = null; toast(er.message); });
});
document.addEventListener('pointermove', (e) => { if (PTT && (Math.abs(e.clientX - PTT.x) > 80 || Math.abs(e.clientY - PTT.y) > 80)) pttEnd('move'); });
document.addEventListener('pointerup', () => { if (PTT) pttEnd('send'); });
document.addEventListener('pointercancel', () => { if (PTT) pttEnd('move'); });
document.addEventListener('click', (e) => { if ((PTT || Date.now() - (window.__pttSw || 0) < 500) && e.target.closest && e.target.closest('.composer') && e.detail !== 0) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('[data-act="vrec"]')) e.preventDefault(); });
function scrChat() {
  const empty = S.msgs.length ? '' : '<div class="empty" style="padding:20px 6px">' + emptyArt('chat') + '<h3>ابدأ الحديث</h3><p class="mut">اكتب لأخصائيك أي سؤال عن خطتك أو يومك. يصله إشعار.</p></div>';
  return '<div class="scr"><div class="chat"><div class="who"><button class="back" data-act="chatClose" aria-label="رجوع" style="width:40px;height:40px;border-radius:13px;display:grid;place-items:center;background:var(--glass);border:1px solid var(--line)">' + I('back') + '</button><button class="drwho" data-act="drCard" aria-label="ملف أخصائيك"><div class="av sm"' + (S.dph ? ' style="padding:0;overflow:hidden"' : '') + '>' + drAv() + '</div><div style="flex:1;min-width:0"><b>' + esc(S.dname) + '</b><div class="dim">' + (S.dpf && S.dpf.sp ? esc(S.dpf.sp) : 'يرد عادة خلال ساعات العمل') + '</div></div></button></div>'
    + (S.replyAt ? '<div class="replyb">' + I('clock') + ' يرد أخصائيك على الرسائل يومياً الساعة ' + esc(hm12(S.replyAt)) + ' — اكتب متى شئت.</div>' : '') + '<div class="thread" id="thread">' + empty + bubbles() + '</div>'
    + (S.msgs.length ? '' : '<div class="qr">' + CLIENT_Q.map((q) => '<button data-act="qmsg" data-v="' + esc(q) + '">' + esc(q) + '</button>').join('') + '</div>')
    + (S.ctx ? '<div class="ctxbar">' + I('utensils') + '<span>بخصوص: ' + esc(S.ctx) + '</span><button class="link" data-act="ctxClear" aria-label="إزالة">' + I('x') + '</button></div>' : '')
    + (V.vrec ? '<div class="composer vrec"><button class="vx" data-act="vcancel" aria-label="إلغاء التسجيل">' + I('x') + '</button><span class="vdot" aria-hidden="true"></span><b id="vrT">0:00</b><span class="dim">' + (V.vrec === 2 ? 'جارٍ الإرسال…' : PTT ? 'ارفع إصبعك للإرسال • اسحب بعيداً للإلغاء' : 'يسجّل… حتى 5 دقائق') + '</span><button class="snd" data-act="vsend" aria-label="إرسال الرسالة الصوتية"' + (V.vrec === 2 ? ' disabled' : '') + '>' + CZG.send + '</button></div>'
      : (V.skp ? skPanel() : '')
      + '<div class="composer"><button class="mic attb' + (sheet && sheet.t === 'att' ? ' on' : '') + '" data-act="attOpen" aria-label="إرفاق: صورة أو تحليل أو دواء" aria-haspopup="dialog">' + I('plus') + '</button>' + (window.HXSK ? '<button class="mic' + (V.skp ? ' on' : '') + '" data-act="skp" aria-label="الملصقات" aria-expanded="' + !!V.skp + '">😊</button>' : '') + '<textarea id="chatIn" rows="1" maxlength="2000" placeholder="اكتب رسالتك…" aria-label="رسالتك"></textarea>' + (window.HXV && HXV.ok() ? '<button class="czmic" data-act="vrec" aria-label="تسجيل رسالة صوتية">' + CZG.mic + '</button>' : '') + '<button class="snd czsnd" data-act="sendc" aria-label="إرسال">' + CZG.send + '</button></div>') + '</div></div>';
}
function sendMsg(text) {
  text = String(text || '').trim().slice(0, 2000); if (!text || S.removed) return false;
  const m = { from: 'c', t: text, ts: now(), ctx: S.ctx }; S.msgs.push(m); S.ctx = ''; const ci = $('#chatIn'); if (ci) ci.value = ''; send({ t: 'msg', text: m.t, ctx: m.ctx, ts: m.ts }).then(render); return true;
}
document.addEventListener('keydown', (e) => {     // Enter يرسل، وShift+Enter سطر جديد
  if (e.key === 'Enter' && !e.isComposing && e.target && e.target.id === 'plIn') { e.preventDefault(); const b = document.querySelector('[data-act="plAdd"]'); if (b) b.click(); return; }
  const t = e.target; if (e.key !== 'Enter' || e.shiftKey || e.isComposing || !t || t.id !== 'chatIn') return;
  e.preventDefault(); const b = t.parentNode.querySelector('.snd'); if (b) b.click();
});
function applyDislike(f) {
  if (!S.plan) return 0; let c = 0; const no = foodsOf('no');
  S.plan.forEach((d) => d.slots.forEach((s) => s.lines.forEach((l) => {
    if (l[1] !== f) return; const alt = (l[3] || []).find((a) => !no.includes(a[0])); if (!alt) return;
    l[3] = l[3].filter((a) => a !== alt).concat([[l[1], l[2]]]); l[1] = alt[0]; l[2] = alt[1]; l[4] = 'لأنك لا تحب «' + f + '»'; c++;
  })));
  return c;
}
function foodInPlan(f) { return S.plan && S.plan.some((d) => d.slots.some((s) => s.lines.some((l) => l[1] === f))); }

// ---------- العرض
let lastKey = '';
function render() {
  if (V.khWant && S && K && V.screen === '') { V.khWant = 0; if (S.kh && S.kh.on) V.kh = 1; else if (!S.guest) V.khg = { i: 0, guest: false }; }   // فُتح التطبيق من رابط التحدي
  if (S && S.chat && (S.unreadC || S.msgs.some((m) => m.from === 'd' && !m.rr))) readReceipt();
  const sc = $('.scroll'), key = (S ? S.screen + S.step + S.tab + (S.chat ? 'c' : '') : '') + V.screen + (V.az ? 'az' + V.az.k : '') + (V.qr ? 'qr' : '') + (V.khg ? 'g' + V.khg.i : ''), top = sc ? sc.scrollTop : 0;
  let scr;
  if (V.khg && (V.screen === 'khg' || S)) scr = scrKhGuide(); else if (V.screen === 'boot') scr = scrBoot(); else if (V.screen === 'bad') scr = scrBad(); else if (V.screen === 'start') scr = scrStart(); else if (V.screen === 'inst') scr = scrInst(); else if (V.screen === 'moved') scr = scrMoved(); else if (V.screen === 'lock') scr = scrLock(); else if (V.screen === 'pin') scr = scrPin(); else if (V.screen === 'onb') scr = scrOnb();
  else scr = V.az ? scrAdhkar() : V.qr ? scrReader() : V.qfree ? scrQuranFree() : S.screen === 'khams' ? (S.kh && S.kh.on ? scrKhams() : scrKhRestart()) : V.kh && S.kh && S.kh.on ? scrKhams() : V.rd && !V.wk && !V.bd && S && S.plan && S.screen === 'app' ? scrReady() : V.cpk && S && S.plan && S.screen === 'app' ? scrChp() : V.mv ? scrMv() : V.sd != null && S.sd && S.sd.st ? scrSd() : V.hf ? scrHF() : V.wk ? scrWk() : V.bd ? scrBody() : V.pan != null ? scrPantry() : V.pf != null ? scrProf() : false && S.rqOpen && window.RL && RL.idx ? scrQuiz() : S.chat ? scrChat() : S.plan && S.screen === 'app' ? scrApp() : { invite: scrInvite, setup: scrSetup, wizard: scrWizard, review: scrReview, sent: scrSent, app: scrSent }[S.screen]();
  const keep = {}; document.querySelectorAll('video[data-keep]').forEach((n) => { keep[n.dataset.keep] = n; });
  const cmI = $('#cmIn'), cmV = cmI ? [cmI.value, document.activeElement === cmI] : null;
  const chI = $('#chatIn'), chV = chI ? [chI.value, document.activeElement === chI, chI.selectionStart] : null;          // مسودة رسالة الشات تبقى عند وصول رسالة جديدة          // مسودة التعليق تبقى عند إعادة الرسم (وصول التعليقات مثلاً)
  const fs = S && S.ui && [1.15, 1.3].indexOf(S.ui.fs) >= 0 ? String(S.ui.fs) : '1';          // 0.60 أ2: حجم الخط العام
  if (document.documentElement.style.getPropertyValue('--fs') !== fs) document.documentElement.style.setProperty('--fs', fs);
  $('#root').innerHTML = '<div class="stage"><div class="device">' + (V.online ? '' : '<div class="offline" role="status">بلا اتصال — تُرسل بياناتك عند عودة الإنترنت</div>') + scr + (S ? sheetHtml() : '') + (toastMsg ? '<div class="toast" role="status">' + I('check') + '<span>' + esc(toastMsg) + '</span><button class="tx" data-act="toastX" aria-label="إغلاق الإشعار">' + I('x') + '</button></div>' : '') + '</div></div>';
  placeBars();
  document.querySelectorAll('video[data-keep]').forEach((n) => { const o = keep[n.dataset.keep]; if (o && o !== n) n.replaceWith(o); });   // فيديو يعمل لا يتوقف عند إعادة الرسم
  if (cmV) { const n = $('#cmIn'); if (n) { n.value = cmV[0]; if (cmV[1]) n.focus(); } }
  if (chV && chV[0]) { const n = $('#chatIn'); if (n) { n.value = chV[0]; if (chV[1]) { n.focus(); try { n.setSelectionRange(chV[2], chV[2]); } catch (e) { } } } }
  const s2 = $('.scroll'); if (s2 && key === lastKey) s2.scrollTop = top; lastKey = key;
  const th = $('#thread'); if (th) { th.dataset.pin = th.dataset.pin || '1'; const go = () => { if (th.dataset.pin !== '0') th.scrollTop = th.scrollHeight; }; go(); requestAnimationFrame(() => { go(); requestAnimationFrame(go); }); setTimeout(go, 150); if (!th._pb) { th._pb = 1; th.addEventListener('scroll', () => { th.dataset.pin = (th.scrollHeight - th.scrollTop - th.clientHeight < 80) ? '1' : '0'; }, { passive: true }); } }
  onbSplashTimer(); introRun(); fillCerts(); fillKit(); if (window.HxMotion) HxMotion.after(); if (S && S.chal && S.screen === 'app' && V.screen === '') chalCheck(); chalCheck(); whMaybe(); actMaybe(); badgeSync(); { const c = $('#chatIn'); if (c) c.focus(); focusChat = false; }
  if (S && K) save();
  if (!V.trSched && tourAuto()) { V.trSched = 1; setTimeout(() => { V.trSched = 0; if (tourAuto()) tourStart(); }, 900); }
}
let focusChat = false;
// 0.60 أ3–أ4: شريط «بلا اتصال» والإشعار القصير جزء من التخطيط لا طبقة فوق المحتوى: لا يغطيان زراً ولا عنواناً.
// الإشعار فوق كل الأشرطة السفلية (شريط التبويب، «سجّل يومك»، أزرار الأسفل)، وتحت الرأس في الشاشات كثيفة الأزرار أسفلها (التحدي والسبحة والأذكار والإرشاد والمصحف)، وتحت عنوان الورقة السفلية إن كانت مفتوحة
function placeBars() {
  const dev = $('.device'); if (!dev) return; const scr = dev.querySelector(':scope > .scr'), off = dev.querySelector(':scope > .offline'), t = dev.querySelector(':scope > .toast');
  const hdOf = (x) => x && (x.querySelector(':scope > .hd') || x.querySelector(':scope > .chat > .who'));
  if (off && scr) { const h = hdOf(scr); if (h) h.after(off); else scr.prepend(off); }
  if (!t) return; const sh = dev.querySelector(':scope > .sheet .sh');
  if (sh) { sh.after(t); return; }
  if (!scr) return; t.classList.add('inflow');
  if (scr.classList.contains('khs') || V.khg) { const h = hdOf(scr); if (h) (off && off.parentNode === scr ? off : h).after(t); else scr.prepend(t); return; }
  const foot = scr.querySelector(':scope > .foot') || scr.querySelector(':scope > .chat > .composer');
  if (foot) { foot.before(t); return; }
  const sc = scr.querySelector(':scope > .scroll'); if (sc) sc.after(t); else scr.append(t);
  const r = scr.getBoundingClientRect(); let top = r.bottom; scr.querySelectorAll(':scope > .tabbar, :scope > .logbar').forEach((b) => { top = Math.min(top, b.getBoundingClientRect().top); });
  dev.style.setProperty('--bars', Math.max(0, Math.round(r.bottom - top)) + 'px');
}
function startLoop() { clearInterval(V.timer); V.timer = setInterval(() => { if (!document.hidden) { if (!S.chat && pollDue(mainGap())) poll(); if (now() - FD.at > 5 * 60000) fdLoad().then(render); } }, 5000); poll(); fdLoad().then(render); pushSetup(false).then((st) => { if (st === 'on') render(); remSync(); }); almCheck(); }

// ---------- رمز الدخول: الإنشاء والفتح
async function onPin() {
  if (V.screen === 'pin') {
    if (!V.pin1) { V.pin1 = V.pin; V.pin = ''; V.err = ''; return render(); }
    if (V.pin !== V.pin1) { V.pin = ''; V.pin1 = ''; V.err = 'الرمزان غير متطابقين، ابدأ من جديد.'; return render(); }
    if (V.guest) {                                   // 0.58: مشترك في «تحدي الخمس» فقط، بلا أخصائي: حساب محلي مشفّر برمزه
      SALT = crypto.getRandomValues(new Uint8Array(16)); K = await pinKey(V.pin, SALT); await persist();
      V.guest = false; V.screen = ''; V.pin = V.pin1 = ''; startLoop(); toast('بدأ التحدي. بالتوفيق'); return render();
    }
    if (V.xfer) {                                    // حساب منقول: لا انضمام جديد، فقط قفل نسخة هذا الجهاز برمزه
      SALT = crypto.getRandomValues(new Uint8Array(16)); K = await pinKey(V.pin, SALT); await persist();
      V.xfer = false; V.screen = ''; V.pin = V.pin1 = ''; startLoop(); toast(V.restored ? 'رجعت بياناتك ✓ وكمّل مع أخصائيك' : 'وصل حسابك ✓ وخطتك كما هي'); V.restored = false; return render();
    }
    V.busy = true; V.err = ''; render();
    try {
      S.ident = await HXC.genIdentity();
      const j = await api('POST', '/v1/join', { token: S.tok, sigPub: S.ident.sigPub, encPub: S.ident.encPub });
      if (j.did !== S.did || await HXC.fpOf(j.dEncPub) !== S.fp) throw new Error('تعذّر التحقق من هوية الأخصائي. لا تكمل، واطلب رابطاً جديداً.');
      S.cid = j.cid; SALT = crypto.getRandomValues(new Uint8Array(16)); K = await pinKey(V.pin, SALT);
      S.screen = (navigator.webdriver && !localStorage.getItem('hx_setup_e2e')) ? 'wizard' : 'setup'; S.step = 1; await persist(); try { sessionStorage.removeItem(TKEY); } catch (e) { }
      V.screen = ''; V.pin = V.pin1 = ''; V.busy = false; startLoop(); render();
    } catch (e) {
      V.busy = false; V.pin = V.pin1 = ''; S.ident = null;
      if (e.code === 'used' || e.code === 'expired' || e.code === 'invite') { V.err = e.message + ' — اطلب رابطاً جديداً من أخصائيك.'; V.screen = 'bad'; } else V.err = e.net ? 'لا اتصال بالإنترنت. تأكد من الاتصال ثم أعد المحاولة.' : e.message;
      render();
    }
    return;
  }
  if (V.screen === 'lock') {
    if (V.until > now()) { V.pin = ''; return render(); }
    V.busy = true; render();
    try {
      await unlock(V.pin); V.screen = ''; V.pin = ''; V.err = ''; V.tries = 0; V.busy = false;
      if (S.xferId) { const x = await api('GET', '/v1/xfer/' + S.xferId + '/status').catch(() => null); if (x && x.claimed) return xferDone(); if (x && x.expired) { delete S.xferId; save(); } }
      startLoop(); render();
    }
    catch (e) { V.busy = false; V.pin = ''; V.tries++; V.err = 'الرمز غير صحيح'; if (V.tries >= 5) { V.until = now() + 30000 * Math.pow(2, V.tries - 5); setTimeout(render, V.until - now() + 50); } render(); }
  }
}
// ---------- البداية
// ---- 0.83: رابط تنزيل التطبيق (?i=1) بضغطة واحدة، وجولة تعريفية بتظليل أول دخول، وشاشة «جاهز للبداية»
const TD = {
  eg: { ask: ['أهلاً بيك! 👋', 'من أنهي بلد؟ علشان نكلمك بلهجتك.'], chat: ['راسل أخصائيك', 'اضغط هنا واكتب لأخصائيك في أي وقت، وهيرد عليك.'], today: ['الرئيسية', 'هنا مهمتك دلوقتي وملخص يومك والمية، وتحتهم «ويدجتاتي»: ضيف اللي يهمك بس.'], plan: ['خطتي', 'هنا هتلاقي خطة أكلك وتمرينك الأسبوعية، وتسجّل الماء وتعلّم الوجبات اللي أكلتها.'], feed: ['تثقيف', 'منشورات تثقيف من أخصائيك ومكتبة تمارين بالفيديو.'], me: ['نسختي', 'قياساتك وصور تقدمك وشهاداتك وملفك الصحي.'], you: ['أنا', 'تقدّمك وملفك الصحي وتفضيلاتك والإعدادات، وتقدر تعيد الجولة من هنا.'], next: 'التالي', skip: 'تخطّي', go: 'يلا نبدأ',
    rd: ['جاهز تبدأ 🎉', 'خلّي أول خطوة دلوقتي:'], r1: ['سجّل قياساتك دلوقتي', 'وزنك (والخصر لو حابب)، علشان نعرف نقطة البداية.'], r2: ['حدّد موعد قياسك الجاي', 'نذكّرك كل أسبوع في اليوم والساعة اللي تختارهم.'], r3: ['ابعت صورتك دلوقتي (اختياري)', 'علشان تقارنها بصورتك بعد كام أسبوع. تصل أخصائيك لوحده، وإنت اللي بتقرر لو توافق إنها تُستخدم بعد إخفاء وجهك، أو لأ.'], start: 'ابدأ استخدام التطبيق' },
  gulf: { ask: ['حيّاك الله! 👋', 'من أي بلد أنت؟ نكلمك بلهجتك.'], chat: ['راسل أخصائيك', 'اضغط هنا واكتب لأخصائيك في أي وقت، وبيرد عليك.'], today: ['الرئيسية', 'هنا مهمتك الحين وملخص يومك والماء، وتحتهم «ويدجتاتي»: أضف اللي يهمك بس.'], plan: ['خطتي', 'هنا تلقى خطة أكلك وتمرينك الأسبوعية، وتسجّل الماء وتعلّم الوجبات اللي أكلتها.'], feed: ['تثقيف', 'منشورات تثقيف من أخصائيك ومكتبة تمارين بالفيديو.'], me: ['نسختي', 'قياساتك وصور تقدمك وشهاداتك وملفك الصحي.'], you: ['أنا', 'تقدّمك وملفك الصحي وتفضيلاتك والإعدادات، وتقدر تعيد الجولة من هنا.'], next: 'التالي', skip: 'تخطّي', go: 'يلا نبدأ',
    rd: ['جاهز للبداية 🎉', 'خل أول خطوة الحين:'], r1: ['سجّل قياساتك الحين', 'وزنك (والخصر إن حبيت)، عشان نعرف نقطة البداية.'], r2: ['حدّد موعد قياسك الجاي', 'نذكّرك كل أسبوع في اليوم والساعة اللي تختارهم.'], r3: ['أرسل صورتك الحين (اختياري)', 'عشان تقارنها بصورتك بعد كم أسبوع. تصل أخصائيك وحده، وأنت اللي تقرر توافق تُستخدم بعد إخفاء وجهك، أو لا.'], start: 'ابدأ استخدام التطبيق' },
  msa: { ask: ['مرحباً بك 👋', 'من أي بلد أنت؟ لنخاطبك بلهجتك.'], chat: ['راسل أخصائيك', 'اضغط هنا واكتب لأخصائيك في أي وقت.'], today: ['الرئيسية', 'هنا مهمتك الآن وملخص يومك والماء، وتحتها «ويدجتاتي»: أضف ما يهمك فقط.'], plan: ['خطتي', 'هنا تجد خطتك الغذائية والتمرينية الأسبوعية، وتسجّل الماء وتعلّم وجباتك.'], feed: ['تثقيف', 'منشورات تثقيف من أخصائيك ومكتبة تمارين بالفيديو.'], me: ['نسختي', 'قياساتك وصور تقدمك وشهاداتك وملفك الصحي.'], you: ['أنا', 'تقدّمك وملفك الصحي وتفضيلاتك والإعدادات، وتقدر تعيد الجولة من هنا.'], next: 'التالي', skip: 'تخطّي', go: 'هيّا نبدأ',
    rd: ['أنت جاهز للبداية 🎉', 'ابدأ بهذه الخطوات الآن:'], r1: ['سجّل قياساتك الآن', 'وزنك (والخصر إن رغبت) لنعرف نقطة البداية.'], r2: ['حدّد موعد قياسك القادم', 'نذكّرك كل أسبوع في اليوم والساعة اللذين تختارهما.'], r3: ['أرسل صورتك الآن (اختياري)', 'لمقارنتها بصورتك المستقبلية. تصل أخصائيك وحده، وأنت من يقرر الموافقة على استخدامها بعد إخفاء وجهك أو عدمها.'], start: 'ابدأ استخدام التطبيق' }
};
TD.lev = TD.msa;
const tdx = () => TD[whDia()] || TD.msa;
const TOUR = [['chat', '.hmchat, .chatbtn'], ['today', '.tabbar [data-v="today"]'], ['plan', '.tabbar [data-v="plan"]'], ['feed', '.tabbar [data-v="feed"]'], ['you', '.tabbar [data-v="me"]']];
function tourAuto() { try { if (navigator.webdriver && !localStorage.getItem('hx_tour_e2e')) return false; } catch (e) { } return !!(S && S.screen === 'app' && S.plan && !S.tour && S.planAt && now() - S.planAt < 3 * 864e5 && V.screen === '' && !V.rd && !V.trSched && !document.getElementById('tour') && !document.getElementById('alm')); }
function tourStart(force) { if (force) { S.tab = 'today'; render(); } V.tr = { i: whs().nat ? 0 : -1 }; tourDraw(); }
function tourEnd(toReady) { const el = document.getElementById('tour'); if (el) el.remove(); V.tr = null; if (toReady) { V.rd = 1; V.mqE = V.mqE || (mqSet() ? Object.assign({}, S.mq) : { d: 5, t: '08:00' }); } else { S.tour = { done: now() }; save(); } render(); }
function tourDraw() {
  if (!V.tr || !S) return; const T = tdx(); let el = document.getElementById('tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  if (V.tr.i < 0) { el.innerHTML = '<div class="tr-dim"></div><div class="tr-ask"><h2>' + T.ask[0] + '</h2><p class="mut">' + T.ask[1] + '</p><div class="chips">' + ['مصر', 'السعودية', 'الإمارات', 'الكويت', 'الأردن', 'دولة أخرى'].map((c) => '<button class="chip" data-tr="nat" data-v="' + c + '">' + c + '</button>').join('') + '</div><button class="btn sec sm" data-tr="skip">' + T.skip + '</button></div>'; return; }
  const st = TOUR[V.tr.i]; if (!st) return tourEnd(true); const tgt = document.querySelector(st[1]); if (!tgt) { V.tr.i++; return tourDraw(); }
  const r = tgt.getBoundingClientRect(), pad = 7, W = Math.min(340, innerWidth - 28), lb = tgt.textContent.replace(/\s+/g, ' ').trim().replace(/\d+$/, '').trim(), txt = T[st[0]] || ['', ''];
  const left = Math.max(14, Math.min(innerWidth - W - 14, r.left + r.width / 2 - W / 2)), below = r.top < innerHeight / 2, pos = below ? 'top:' + (r.bottom + pad + 12) + 'px' : 'bottom:' + (innerHeight - r.top + pad + 12) + 'px', ax = Math.max(18, Math.min(W - 18, r.left + r.width / 2 - left));
  el.innerHTML = '<div class="tr-dim"></div><div class="tr-hole" style="left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px"></div>'
    + '<div class="tr-bub' + (below ? ' dn' : ' up') + '" style="left:' + left + 'px;width:' + W + 'px;' + pos + ';--ax:' + ax + 'px"><div class="dim">' + (V.tr.i + 1) + ' من ' + TOUR.length + '</div><b>' + esc(st[0] === 'chat' ? txt[0] : (lb || txt[0])) + '</b><p>' + txt[1] + '</p><div class="row"><button class="btn sm sec" data-tr="skip">' + T.skip + '</button><button class="btn sm" data-tr="next">' + (V.tr.i === TOUR.length - 1 ? T.go : T.next) + '</button></div></div>';
}
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-tr]'); if (!b || !V.tr) return; const k = b.dataset.tr;
  if (k === 'nat') { const w = whs(); w.nat = b.dataset.v; S.p.nat = w.nat; save(); V.tr.i = 0; tourDraw(); }
  else if (k === 'next') { V.tr.i++; if (V.tr.i >= TOUR.length) tourEnd(true); else tourDraw(); }
  else if (k === 'skip') tourEnd(false);
});
window.addEventListener('resize', () => { if (V && V.tr) tourDraw(); });
function scrReady() {
  const T = tdx(), d1 = (S.checks || []).length > 0, d2 = mqSet(), d3 = (S.bodies || []).length > 0, mk = (ok, n) => '<span class="rdn' + (ok ? ' ok' : '') + '">' + (ok ? '✓' : n) + '</span>';
  return '<div class="scr"><div class="scroll"><div class="stack"><div class="empty"><div class="ei" style="background:rgba(111,227,169,.15);color:var(--mint)">' + I('check') + '</div><h1>' + T.rd[0] + '</h1><p class="mut">' + T.rd[1] + '</p></div>'
    + '<section class="card stack rdc' + (d1 ? ' done' : '') + '"><div class="row">' + mk(d1, 1) + '<div style="flex:1"><h3>' + T.r1[0] + '</h3><p class="dim">' + T.r1[1] + '</p></div></div>' + (d1 ? '' : '<button class="btn full" data-act="rdWk">' + T.r1[0] + '</button>') + '</section>'
    + '<section class="card stack rdc' + (d2 ? ' done' : '') + '"><div class="row">' + mk(d2, 2) + '<div style="flex:1"><h3>' + T.r2[0] + '</h3><p class="dim">' + T.r2[1] + '</p></div></div>' + (d2 ? '<p class="dim">✓ ' + esc(DATA.dayNames[S.mq.d]) + ' • ' + hm12(S.mq.t) + '</p>' : mqEdit(V.mqE || (V.mqE = { d: 5, t: '08:00' }), 'mqSave')) + '</section>'
    + '<section class="card stack rdc' + (d3 ? ' done' : '') + '"><div class="row">' + mk(d3, 3) + '<div style="flex:1"><h3>' + T.r3[0] + '</h3><p class="dim">' + T.r3[1] + '</p></div></div>' + (d3 ? '' : '<button class="btn sec full" data-act="rdBd">' + I('camera') + ' التقط أو اختر صورة</button>') + '</section>'
    + '</div></div><div class="foot"><button class="btn" data-act="rdDone">' + T.start + '</button></div></div>';
}
function scrChp() {
  const T = tdx(), card = (ic, t, d, tags, a) => '<section class="card stack chpc"><div class="row"><span class="rdn">' + ic + '</span><div style="flex:1"><h3>' + t + '</h3><p class="dim">' + d + '</p></div></div><button class="btn full" data-act="chpJoin" data-v="' + a + '">اشترك في هذا التحدي</button></section>';
  return '<div class="scr"><div class="scroll"><div class="stack"><div class="empty"><div class="ei" style="background:rgba(255,200,87,.15);color:var(--amber)">🏆</div><h1>وقت التحدي</h1><p class="mut">اشترك في التحدي المناسب لك، وتابعه من شاشتك الرئيسية. يمكنك تغييره لاحقاً.</p></div>'
    + card('🌱', 'تحدي العادات السبع', '٧ أيام لتطوير نفسك، عادة كل يوم بمهام صغيرة، ومهام صغيرة تناسب يومك.', '', 'sd')
    + (typeof khCard === 'function' && !(S.kh && S.kh.on) ? card('🌙', 'تحدي الخمس', '٣٠ يوماً: الصلاة في وقتها، وورد من القرآن، والماء، والأذكار، و٣٠ دقيقة حركة يومياً.', '', 'kh') : '')
    + card('🚶', 'تحدي الحركة', '٧ أيام، كل يوم فيديو مشي في بيتك مدته نحو ٣٠ دقيقة، وشهادة عند الإتمام.', '', 'mv')
    + '</div></div><div class="foot"><button class="btn sec" data-act="chpSkip">ليس الآن</button></div></div>';
}
function scrInst() {
  const st = installState(), u = V.inst && V.inst.u, host = location.host, ch = 'intent://' + host + '/?i=1' + (u ? '&u=' + encodeURIComponent(u) : '') + '#Intent;scheme=https;package=com.android.chrome;end';
  let body;
  if (V.instDone) body = '<div class="empty"><div class="ei" style="background:rgba(111,227,169,.15);color:var(--mint)">' + I('check') + '</div><h1>تم تنزيل التطبيق ✓</h1><p class="mut">افتح «زنها» من الشاشة الرئيسية في جوالك، ثم اختر «لديّ اسم مستخدم وكلمة سر»' + (u ? ' واكتب اسم المستخدم: <b dir="ltr">' + esc(u) + '</b>' : '') + '.</p></div>';
  else if (st === 'prompt') body = '<p class="mut">اضغط الزر وسيُنزَّل «زنها» على جوالك ويظهر على شاشتك الرئيسية كأي تطبيق.</p><button class="btn full big" data-act="instGo">' + I('plusSq') + ' تنزيل التطبيق على جوالك</button>';
  else if (st === 'inapp') body = '<div class="banner info">' + I('phone') + '<span>أنت داخل متصفح تطبيق آخر (مثل واتساب)، والتنزيل لا يعمل من هنا. افتح الرابط في Chrome.</span></div>' + (isAndroid ? '<a class="btn full" href="' + esc(ch) + '">فتح في Chrome</a>' : '') + '<button class="btn sec full" data-act="copyLink">' + I('copy') + ' نسخ الرابط</button>';
  else if (st === 'ios') body = '<ol class="steps"><li>اضغط زر المشاركة ' + I('share') + ' في Safari</li><li>اختر «إضافة إلى الشاشة الرئيسية» ' + I('plusSq') + '</li><li>افتح «زنها» من أيقونته</li></ol>';
  else if (st === 'android') body = '<ol class="steps"><li>اضغط على القائمة ⋮ أعلى المتصفح</li><li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»</li><li>افتح «زنها» من أيقونته</li></ol>';
  else if (st === 'done') body = '<p class="mut">«زنها» مثبّت على هذا الجهاز بالفعل.</p>';
  else body = '<div class="banner info">' + I('phone') + '<span>افتح هذا الرابط من جوالك لتنزيل التطبيق عليه.</span></div><button class="btn sec full" data-act="copyLink">' + I('copy') + ' نسخ الرابط</button>';
  return '<div class="scr"><div class="boot"><div class="stack instl" style="max-width:340px"><div class="empty"><div class="ei"><img alt="" src="/icon.png" width="64" height="64" style="border-radius:16px"></div><h1>نزّل تطبيق «زنها»</h1><p class="mut">أرسل لك أخصائيك التطبيق جاهزاً. بعد التنزيل تدخل باسم مستخدم وكلمة سر وتجد خطتك وتمرينك.</p></div>' + body + '<button class="link" data-act="instSkip" style="margin-top:6px">متابعة بدون تنزيل</button></div></div></div>';
}
async function boot() {
  if (DEMO) { S = Object.assign(fresh(), JSON.parse(JSON.stringify(DEMO.state))); S.chat = false; S.day = TODAY; S.screen = 'app'; S.cid = 'demo'; mkData(); V.screen = onbSeen() ? '' : 'onb'; V.onb = { i: 0 }; return render(); }
  const m = /#t=([A-Za-z0-9_-]{16,40})\.([A-Za-z0-9_-]{11})\b/.exec(location.hash);
  try { if (/[?&]tr=1\b/.test(location.search)) sessionStorage.setItem('hissati_tr', '1'); } catch (e) { }      // 1.16 رابط التجربة السريعة للأخصائي
  if (m) { try { sessionStorage.setItem(TKEY, m[1] + '.' + m[2]); } catch (e) { } history.replaceState(null, '', location.pathname); }
  const khL = /^#khams\b/.test(location.hash); if (khL) { history.replaceState(null, '', location.pathname); V.khWant = 1; }       // 0.58: رابط التحدي
  try { const q = new URLSearchParams(location.search); if (q.get('i') === '1') { V.inst = { u: String(q.get('u') || '').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 30) }; history.replaceState(null, '', location.pathname + location.hash); } } catch (e) { }
  const rb = /#rb=([A-Za-z0-9_-]{8,64})\.([A-Za-z0-9_-]{43})\.([A-Za-z0-9_-]{43})\b/.exec(location.hash);      // 2.44 رابط استرجاع من الأخصائي
  if (rb) { history.replaceState(null, '', location.pathname); if (!localStorage.getItem(KEY)) return bkRestore(rb[1], rb[2], rb[3]); toast('على الجوال ده حساب «زنها» بالفعل. افتح رابط الاسترجاع على الجوال الجديد.'); }
  if (localStorage.getItem(KEY)) { V.screen = 'lock'; return render(); }
  if (khL && !m) { V.khg = { i: 0, guest: true }; V.screen = 'khg'; return render(); }
  let t = m ? m[1] + '.' + m[2] : null; try { t = t || sessionStorage.getItem(TKEY); } catch (e) { }
  if (!t && V.inst && !standalone) { V.screen = 'inst'; return render(); }
  if (!t) { V.err = ''; V.screen = 'start'; return render(); }
  const [tok, fp] = t.split('.'); V.screen = 'boot'; V.retry = false; render();
  try {
    const h = await HXC.tokenHash(tok); let r;
    try { r = await fetch(API + '/v1/invites/' + h, { cache: 'no-store' }); } catch (e) { const x = new Error('لا اتصال بالإنترنت. تأكد من الاتصال ثم أعد المحاولة.'); x.retry = 1; throw x; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.code === 'used' ? 'استُعمل هذا الرابط من قبل. إن كنت أنت من سجّل فافتح «زنها» من نفس الجوال والمتصفح، وإلا فاطلب رابطاً جديداً من أخصائيك.' : j.code === 'expired' ? 'انتهت صلاحية هذا الرابط. اطلب رابطاً جديداً من أخصائيك.' : r.status >= 500 ? 'المحطة غير متاحة الآن. حاول بعد قليل.' : 'الرابط غير صحيح. افتحه كاملاً من رسالة أخصائيك.');
    if (await HXC.fpOf(j.encPub) !== fp) throw new Error('تعذّر التحقق من هوية الأخصائي في هذا الرابط. لا تكمل، واطلب رابطاً جديداً.');
    S = fresh(); Object.assign(S, { tok, fp, did: j.did, dEnc: j.encPub, dname: j.dname || 'أخصائي التغذية', cat: j.cat || {}, ui: { today2: true } }); S.p.name = j.label || ''; mkData();
    if (j.cat && j.cat.pre) { try { const pr = await HXC.gOpen(HXC.b64u(await HXC.sha256('pre.' + tok)), j.cat.pre); if (pr.sex === 'أنثى' || pr.sex === 'ذكر') S.p.sex = pr.sex; ['age', 'height', 'weight'].forEach((k) => { if (+pr[k] > 0 && +pr[k] < 500) S.p[k] = String(+pr[k]); }); S.pre = 1; } catch (e) { } }      // 1.16 تعبئة مسبقة مشفّرة من الأخصائي
    let trial = false; try { trial = sessionStorage.getItem('hissati_tr') === '1'; } catch (e) { }
    if (trial) { try { localStorage.setItem(ONB_KEY, '1'); localStorage.setItem(INTRO_KEY, '1'); if (!localStorage.getItem(INTRO_CC)) localStorage.setItem(INTRO_CC, 'eg'); } catch (e) { } Object.assign(S.p, { phone: S.p.phone || '0500000000', sex: S.p.sex || 'أنثى', age: S.p.age || '30', weight: S.p.weight || '72', height: S.p.height || '165' }); S.trial = 1; }
    V.screen = onbSeen() ? '' : 'onb'; V.onb = { i: 0 }; render();
  } catch (e) { V.err = e.message; V.retry = !!e.retry; V.screen = 'bad'; render(); }
}

// ---------- الأحداث
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el || el.tagName === 'SELECT' || el.dataset.act === 'consent' || el.disabled) return;
  const a = el.dataset.act, v = el.dataset.v, k = el.dataset.k;
  if (a === 'toastX') { clearTimeout(toastT); toastMsg = ''; render(); return; }
  if (S && zcActs2(a, v)) return;
  // ورقة «ينتظرك» تُغلق قبل الانتقال إلى شاشة كاملة
  if (sheet && sheet.t === 'wait' && /^(wkGo|pfGo|panGo|bdGo|khOpen|khStart|tab|firstWin|notif|sndask|zbOpen|zRenOk)$/.test(a)) sheet = null;
  if (sheet && sheet.t === 'wdg' && !/^(wdg|radio|close|snd)/.test(a)) sheet = null;
  if (sheet && sheet.t === 'hb' && /^(qkRead|qkFree|qkFreeGo|adhkar|breathe|tab|sub|chat)$/.test(a)) sheet = null;          // 2.50: عاداتي تُفتح من ويدجت، وتُغلق قبل الشاشات الكاملة
  if (sheet && /^wdg(Lib|Edit)$/.test(sheet.t) && /^(tab|sub|plOpen|mvOpen|adhkar|whOpen|khOpen|khStart|chat)$/.test(a)) sheet = null;   // 2.50: ورقة الويدجت تُغلق قبل الانتقال
  if (a === 'khgStartG') { V.khg = { i: 0, guest: true }; V.screen = 'khg'; render(); return; }
  if (a.slice(0, 2) === 'kz' && S) { if (kzAct(a, v, el)) render(); return; }
  if (a.slice(0, 2) === 'qk' && S) { if (qkAct(a, v, el)) render(); return; }
  if (a.slice(0, 2) === 'kh' && (V.khg || S)) { if (V.khg ? khGuideAct(a, v, el) : khAct(a, v)) render(); return; }
  switch (a) {
    case 'introCC': { const o = V.onb || (V.onb = { i: 0 }); o.cc = v; try { localStorage.setItem(INTRO_CC, v); } catch (e) { } o.in = 1; o.ty = null; if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { } render(); return; }
    case 'introTap': case 'introNext': { const o = V.onb; if (!o || !introOn()) return; if (o.ty && !o.ty.done) { o.ty.done = true; render(); return; } if (a === 'introTap') return; if ((o.in || 0) >= 4) { introEnd(false); return; } o.in = (o.in || 0) + 1; o.ty = null; render(); return; }
    case 'introSkip': introEnd(true); return;
    case 'onbNext': onbNextStage(1); return;
    case 'onbPrev': onbNextStage(-1); return;
    case 'onbSkip': case 'onbFinish': onbDone(); return;
    case 'firstWin': { const L = dl(TODAY); L.water = Math.max(1, L.water || 0); queueLog(dkey(new Date())); S.fw = 'done'; save(); celebrate('first'); break; }
    case 'retry': boot(); return;
    case 'toLock': V.screen = 'lock'; V.err = ''; break;
    case 'install': if (bip) { bip.prompt(); bip.userChoice.then((c) => { if (c && c.outcome === 'accepted') toast('جارٍ التثبيت…'); bip = null; render(); }).catch(() => { }); } return;
    case 'instLater': S.instLater = now(); break;
    case 'zRenOk': S.zRen = now(); save(); break;
    case 'copyInv': copyText(S.tok + '.' + S.fp, 'نُسخ رمز الدعوة — ألصقه في «زنها» بعد فتحه من الشاشة الرئيسية'); return;
    case 'copyLink': copyText(API + '/#t=' + S.tok + '.' + S.fp, 'نُسخ الرابط — افتحه في Chrome أو Safari'); return;
    case 'instGo': if (bip) { bip.prompt(); bip.userChoice.then((c) => { if (c && c.outcome === 'accepted') V.instDone = 1; bip = null; render(); }).catch(() => { }); } return;
    case 'instSkip': V.screen = 'start'; break;
    case 'rdWk': V.wk = 1; V.wkD = {}; break;
    case 'rdBd': V.bd = 1; V.bdD = {}; break;
    case 'rdDone': V.rd = 0; S.tour = { done: now() }; if (!S.cpk && !S.sd && !S.mv && !S.chal) V.cpk = 1; save(); break;
    case 'tourGo': tourStart(true); return;
    case 'copyInv': copyText(S.tok + '.' + S.fp, 'نُسخ رمز الدعوة — ألصقه في «زنها» بعد فتحه من الشاشة الرئيسية'); return;
    case 'copyLink': copyText(V.screen === 'inst' ? API + '/?i=1' + (V.inst && V.inst.u ? '&u=' + encodeURIComponent(V.inst.u) : '') : API + '/#t=' + S.tok + '.' + S.fp, 'نُسخ الرابط — افتحه في Chrome أو Safari'); return;
    case 'zsGo': { const t = document.getElementById('zsLogin'); if (t) t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); setTimeout(() => { const x = document.getElementById('invIn'); if (x) x.focus({ preventScroll: true }); }, RM ? 0 : 450); return; }
    case 'useInv': {
      const v = ($('#invIn') || {}).value || '', m = /(?:#t=)?([A-Za-z0-9_-]{16,40})\.([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/.exec(v.trim());
      if (!m) { V.err = 'الرابط أو الرمز غير صحيح. انسخه كاملاً من رسالة أخصائيك.'; break; }
      try { sessionStorage.setItem(TKEY, m[1] + '.' + m[2]); } catch (x) { } V.err = ''; boot(); return;
    }
    case 'useCred': {
      const u = (($('#crU') || {}).value || '').trim(), pw = (($('#crP') || {}).value || '').trim(); if (!u || !pw) { V.err = 'اكتب اسم المستخدم وكلمة السر.'; break; } V.busy = true; V.err = ''; render();
      HXC.userHash(u).then((uh) => fetch(API + '/v1/creds/' + uh, { cache: 'no-store' }).then((r) => r.json().catch(() => ({})).then((j) => { if (r.status === 429) throw new Error(j.error || 'محاولات كثيرة، حاول بعد ساعة'); if (!r.ok || !j.blob) throw new Error('bad'); return HXC.credOpen(pw, j); })))
        .then((t) => { const m = /^([A-Za-z0-9_-]{16,40})\.([A-Za-z0-9_-]{11})$/.exec(t); if (!m) throw new Error('bad'); try { sessionStorage.setItem(TKEY, t); } catch (x) { } V.busy = false; V.err = ''; boot(); })
        .catch((x) => { V.busy = false; V.err = x && x.message && x.message !== 'bad' && !/operation/i.test(x.message) && !/decrypt/i.test(x.message) ? x.message : 'اسم المستخدم أو كلمة السر غير صحيحة، أو انتهت صلاحيتها. اطلب من أخصائيك بيانات جديدة.'; render(); }); return;
    }
    case 'useXfer': {
      const v = ($('#xferIn') || {}).value || ''; V.busy = true; V.err = ''; render();
      xferImport(v).then(() => { V.busy = false; V.xfer = true; V.screen = 'pin'; V.pin = V.pin1 = ''; render(); }).catch((x) => { V.busy = false; V.err = x.message; render(); }); return;
    }
    case 'xferNew': {
      sheet = { t: 'xfer', busy: 1 }; render();
      xferNew().then((x) => {
        sheet = { t: 'xfer', code: x.code, exp: x.exp }; render(); clearInterval(V.xt);
        V.xt = setInterval(() => { if (!sheet || sheet.t !== 'xfer' || now() > x.exp) { clearInterval(V.xt); return; } api('GET', '/v1/xfer/' + S.xferId + '/status').then((r) => { if (r.claimed) xferDone(); }).catch(() => { }); }, 3000);
      }).catch((x) => { sheet = { t: 'xfer', err: x.net ? 'لا اتصال بالإنترنت.' : x.message }; render(); }); return;
    }
    case 'copyXfer': copyText(sheet.code, 'نُسخ رمز النقل'); return;
    case 'pin': if (V.busy) return; if (v === '⌫') V.pin = V.pin.slice(0, -1); else if (V.pin.length < 4) { V.pin += v; if (V.pin.length === 4) { render(); onPin(); return; } } break;
    case 'pinBack': if (V.pin1) { V.pin1 = ''; V.pin = ''; } else if (V.guest) { V.guest = false; const f = { name: S.p.name, sex: S.p.sex, lv: S.kh.lv, wg: S.kh.wg, city: S.rem.prCity || '' }; S = null; V.khg = { i: KH_GUIDE.length, guest: true, f }; V.screen = 'khg'; V.pin = ''; } else if (V.xfer) { V.xfer = false; S = null; V.screen = 'start'; V.pin = ''; } else { V.screen = ''; V.pin = ''; } V.err = ''; break;
    case 'forgot': sheet = { t: 'forgot' }; if (!S) { S = fresh(); S.__tmp = 1; } break;
    case 'lock': clearInterval(V.timer); persist(); S = null; K = null; sheet = null; V.screen = 'lock'; V.pin = ''; V.err = ''; break;
    case 'notif': V.pushErr = 0; pushSetup(true).then((st) => { toast(st === 'on' ? 'فُعّلت الإشعارات ✓' : st === 'denied' ? 'الإشعارات محظورة من إعدادات المتصفح' : 'تعذّر تفعيل الإشعارات الآن'); render(); }); return;
    case 'notifLater': S.notifLater = now(); break;
    case 'wipe': if (!S) { S = fresh(); S.__tmp = 1; } sheet = { t: 'wipe' }; break;
    case 'wipeOk': {                                   // 0.60: لا حذف بلا كتابة كلمة «احذف» (بدل confirm)، والأثر نفسه
      if ((($('#wipeIn') || {}).value || '').trim() !== 'احذف') { toast('اكتب كلمة «احذف» للتأكيد'); return; }
      // لا يُعاد حفظ الحالة عند مغادرة الصفحة بعد الحذف
      const done = () => { clearTimeout(saveT); clearInterval(V.timer); S = null; K = null; sheet = null; V.screen = 'boot'; try { localStorage.removeItem(KEY); sessionStorage.removeItem(TKEY); } catch (x) { } location.replace(location.pathname); };
      const unsub = swReg ? swReg.then((r) => r && r.pushManager.getSubscription()).then((x) => x && x.unsubscribe()).catch(() => { }) : Promise.resolve();
      if (S && S.ident && S.cid && !S.__tmp) unsub.then(() => api('POST', '/v1/clients/remove', {})).catch(() => { }).then(done); else unsub.then(done); return;
    }
    case 'chat': S.chat = true; sheet = null; focusChat = true; break;
    case 'rqStart': S.rq = S.rq && !S.rq.sentAt ? S.rq : { a: S.rq ? S.rq.a : {}, i: 0 }; S.rq.i = 0; delete S.rq.sentAt; S.rqOpen = true; sheet = null; break;
    case 'rqOpt': rqOpt(v); return;
    case 'rqNext': { const q = rqQs()[S.rq.i]; if (q && q.type === 'num') { const n = +numOnly(($('#rqIn') || {}).value || ''); if (!(n >= q.min && n <= q.max)) { toast('اكتب رقماً بين ' + q.min + ' و' + q.max); return; } S.rq.a[q.id] = n; } S.rq.i++; break; }
    case 'rqBack': if (S.rq.i > 0) S.rq.i--; else S.rqOpen = false; break;
    case 'rqRestart': S.rq = { a: {}, i: 0 }; break;
    case 'rqPick': rqSend(v); break;
    case 'chatClose': S.chat = false; break;
    case 'drCard': sheet = { t: 'dr' }; break;
    case 'ask': { const sl = dayPlan(TODAY).slots[+v]; S.ctx = sl.name + (sl.meal ? ' (' + sl.meal + ')' : ''); S.chat = true; focusChat = true; break; }
    case 'ctxClear': S.ctx = ''; break;
    case 'qmsg': sendMsg(v); break;
    case 'vrec': HXV.start((t) => { const e = $('#vrT'); if (e) e.textContent = t; }, () => { const b = document.querySelector('[data-act="vsend"]'); if (b) b.click(); }).then(() => { V.vrec = 1; render(); }).catch((e) => toast(e.message)); return;      // 1.08 رسالة صوتية (حتى 5 دقائق، تُحذف بعد 7 أيام)
    case 'skp': V.skp = !V.skp; break;      // 1.10 الملصقات
    case 'skNew': HXSK.pick((f) => { const t = prompt('نص على الملصق (اختياري)', '') || ''; HXSK.make(f, t).then((img) => { S.myst = [{ img }].concat(S.myst || []).slice(0, 40); save(); render(); toast('أُضيف إلى ملصقاتي ✓'); }).catch((e) => toast(e.message)); }); return;      // 1.12 ملصقاتي (مثل واتساب)
    case 'skMine': { const x = (S.myst || [])[+v]; if (x && !S.removed) sendSki(x.img); return; }
    case 'skDel': if (confirm('حذف الملصق من ملصقاتي؟')) { S.myst.splice(+v, 1); save(); } break;
    case 'skSave': { const m = S.msgs.find((x) => x.ts === +v && x.ski); if (m) { S.myst = [{ img: m.ski }].concat((S.myst || []).filter((x) => x.img !== m.ski)).slice(0, 40); save(); toast('أُضيف إلى ملصقاتي ✓'); } break; }
    case 'sk': { const S0 = window.HXST && HXST[v]; if (!S0 || S.removed) break; V.skp = 0; const m = { from: 'c', t: 'ملصق: ' + S0[1], ts: now(), sk: v }; S.msgs.push(m); S.msgs = S.msgs.slice(-300); send({ t: 'msg', text: m.t, sk: v, ts: m.ts }).then(render); break; }
    case 'msel': V.msel = V.msel === +v ? 0 : +v; break;
    case 'mdel': { const m = S.msgs.find((x) => x.from === 'c' && x.ts === +v && !x.del); V.msel = 0; if (!m || !confirm('حذف الرسالة لك ولأخصائيك؟')) break;
      const q = S.outbox.findIndex((x) => x.t === 'msg' && x.ts === m.ts); if (m.vo) api('POST', '/v1/vm/del', { k: m.vo.k }).catch(() => { }); if (m.doc) api('POST', '/v1/vm/del', { k: m.doc.k }).catch(() => { });
      m.del = 1; m.t = ''; delete m.vo; delete m.doc; delete m.ctx; if (q >= 0) { S.outbox.splice(q, 1); save(); } else send({ t: 'msgdel', ts: m.ts }); toast('حُذفت الرسالة'); break; }
    case 'vcancel': HXV.stop(true); V.vrec = 0; break;
    case 'vsend': { if (V.vrec !== 1) return; V.vrec = 2; render(); HXV.stop().then((r) => r ? HXV.upload(r, (p, o) => api('POST', p, o)) : null).then((vo) => { V.vrec = 0; if (!vo) { render(); return; } const m = { from: 'c', t: HXV.label(vo.d), ts: now(), vo }; S.msgs.push(m); S.msgs = S.msgs.slice(-300); return send({ t: 'msg', text: m.t, vo, ts: m.ts }).then(render); }).catch((e) => { V.vrec = 0; render(); toast('تعذّر إرسال الرسالة الصوتية: ' + e.message); }); return; }
    case 'sendc': { const t = $('#chatIn'); if (!sendMsg(t && t.value)) return; focusChat = true; break; }
    case 'refresh': toast('جارٍ التحقق…'); poll().then(() => toast(S.req === 'approved' ? 'اعتمدك أخصائيك — خطتك قيد الإعداد' : 'لا جديد بعد')); return;
    case 'go': if (v === 'pin') { V.screen = 'pin'; V.pin = V.pin1 = ''; V.err = ''; } break;
    case 'step': { mkForm(); const n = +v; if (n < 1) return; if (n > FS.length) S.screen = 'review'; else { if (vq(FS[n - 1]).some((q) => q.id === 'mfoods')) S.tls = S.screen === 'wizard' && n < S.step ? tlSeq().length - 1 : 0; S.screen = 'wizard'; S.step = n; } break; }
    case 'tls': { const q = tlSeq(); S.tls = Math.max(0, Math.min(q.length - 1, +v)); requestAnimationFrame(() => { const sc = $('.scroll'); if (sc) sc.scrollTop = 0; }); break; }
    case 'cq1': { S.p.cq = S.p.cq || {}; S.p.cq[k] = S.p.cq[k] === v ? '' : v; break; }
    case 'cqm': { S.p.cq = S.p.cq || {}; const a = S.p.cq[k] = Array.isArray(S.p.cq[k]) ? S.p.cq[k] : [], i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); if (i < 0 && /^x_/.test(k)) S.p.cq[k] = v === 'لا شيء' ? [v] : a.filter((x) => x !== 'لا شيء'); break; }   // 1.69 «لا شيء» يلغي غيره في أسئلة الملف المتكامل
    case 'set': S.p[k] = isNaN(+v) || k === 'sex' || k === 'gphase' ? v : +v; break;
    case 'tlmore': V.tlmore = V.tlmore || {}; V.tlmore[v] = 1; break;
    case 'mf': if (k === 'all') { tlSet(v, tlSt(v) === 'love' ? '' : 'love'); if (tlSt(v) === 'love' && navigator.vibrate) try { navigator.vibrate(8); } catch (e) { } break; } { const m = tlP().mfood[k] || (S.p.mfood[k] = {}), cur = m[v], nx = cur === 'love' ? 'no' : cur === 'no' ? undefined : 'love'; if (nx) m[v] = nx; else delete m[v]; if (nx === 'love' && navigator.vibrate) try { navigator.vibrate(8); } catch (e) { } break; }
    case 'mfno': tlSet(v, tlSt(v) === 'no' ? '' : 'no'); break;
    case 'mfsug': { const m = tlP().mfood[k] || (S.p.mfood[k] = {}), need = Math.min((TL_MIN[k] || {})[v] || 0, tlFoods(k, v).length) - tlCount(k, v); tlFoods(k, v).filter((f) => !m[f[0]]).slice(0, Math.max(0, need)).forEach((f) => { m[f[0]] = 'love'; }); break; }
    case 'fq': { const f = tlP().freq; f[k] = Math.max(0, Math.min(7, f[k] + +v)); break; }
    case 'tog': { const arr = S.p[k], i = arr.indexOf(v); i < 0 ? arr.push(v) : arr.splice(i, 1); break; }
    case 'wday': { const i = S.p.wdays.indexOf(+v); i < 0 ? S.p.wdays.push(+v) : S.p.wdays.splice(i, 1); break; }
    case 'unmeal': { const arr = S.p[k][el.dataset.m]; arr.splice(arr.indexOf(v), 1); break; }
    case 'cat': S[k] = +v; S[k === 'foodCat' ? 'foodQ' : 'prefQ'] = ''; break;
    case 'food': {
      const cur = S.p.food[v], nx = cur === 'love' ? 'no' : cur === 'no' ? undefined : 'love';
      if (nx) S.p.food[v] = nx; else delete S.p.food[v];
      if (S.req !== 'none' && S.screen !== 'wizard') {               // بعد التسجيل: التفضيل يطبَّق على الخطة فوراً ويصل للأخصائي
        let ch = { t: nx || 'clear', f: v, n: 0 };
        if (nx === 'no') { const c = S.plan ? applyDislike(v) : 0; ch.n = c; toast(c ? 'حُذف «' + v + '» من ' + c + ' موضعاً في خطتك، وحلّ محله بديل من نفس المجموعة.' : 'سُجّل أنك لا تحب «' + v + '»، ولن يظهر في خطتك.'); }
        else if (nx === 'love') toast('سيُفضَّل «' + v + '» في خطتك القادمة.');
        if (nx) S.prefLog.push({ t: nx, f: v, n: ch.n, ts: now() });
        send({ t: 'prefs', food: S.p.food, like: S.p.like, nope: S.p.nope, changes: [ch] });
      }
      break;
    }
    case 'submit': {
      if (V.busy) return; V.busy = true; render();
      HXC.fpOf(S.ident.encPub).then((fp) => {
        mkForm(); if (S.p.mfood && FS.some((st) => vq(st).some((q) => q.id === 'mfoods'))) tlAutoFill(); const p = JSON.parse(JSON.stringify(S.p)); ['age', 'weight', 'height', 'bf'].forEach((x) => { p[x] = +numOnly(p[x]) || 0; }); p.phone = latin(p.phone); mkForm(); p.sys = SYS; p.qa = intakeQA(); p.ws = FS.some((st) => vq(st).some((q) => q.id === 'wake')) ? 1 : 0; if (FS.some((st) => st.id === 'xprof' && vq(st).length) && !(S.prof && S.prof.at)) S.prof = { at: now(), a: {}, m: 1 };      /* 2.04: «أكمل ملفك» صار في الاستبيان */ if (SYS === 'g') p.sched = sched(); if (S.cat && S.cat.form && S.cat.form.tailor) { p.tform = 1; p.path = S.cat.path === 'tailor' ? 'tailor' : 'custom'; p.cc = tlCC(); try { p.ccRaw = localStorage.getItem(INTRO_CC) || ''; } catch (e) { } p.target = +numOnly(p.target) || 0; Object.keys(p.mfood || {}).forEach((t) => Object.keys(p.mfood[t]).forEach((n) => { if (p.mfood[t][n] === 'no') p.food[n] = 'no'; else if (!p.food[n]) p.food[n] = 'love'; })); }
        if (!S.weights.length && p.weight) S.weights.push([now(), p.weight]);
        S.req = 'sent'; S.reqMsg = ''; S.screen = 'sent';
        return send({ t: 'intake', p, fp });
      }).then(() => { V.busy = false; render(); return pushSetup(true); }).then(render).catch(() => { });
      return;
    }
    case 'attOpen': V.skp = 0; sheet = { t: 'att' }; break;      // 2.19 لوحة الإرفاق
    case 'attGal': sheet = null; attFile(0, picSend); break;
    case 'attCam': sheet = null; attFile(1, picSend); break;
    case 'attInb': sheet = null; attFile(0, inbSend); break;
    case 'attLabImg': sheet = null; attFile(0, labImgSend); break;
    case 'attMeal': sheet = { t: 'att', k: 'meal' }; break;
    case 'attMealGo': { sheet = null; const si = +v; attFile(1, (f) => phTake(f, si)); break; }
    case 'attDoc': sheet = null; attFile(0, docSend, 'image/*,application/pdf'); break;
    case 'attMeas': sheet = null; V.hf = { k: 'meas', d: {} }; break;
    case 'labAtt': sheet = null; labPick(); break;
    case 'medph': { sheet = null; const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment'); inp.style.display = 'none'; document.body.appendChild(inp); inp.onchange = () => { medTake(inp.files && inp.files[0]); inp.remove(); }; inp.click(); break; }
    case 'photo': { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment'); inp.style.display = 'none'; document.body.appendChild(inp); inp.onchange = () => { phTake(inp.files && inp.files[0], +v); inp.remove(); }; inp.click(); return; }
    case 'rcp': sheet = { t: 'rcp', k: v }; break;
    case 'fdRefresh': FD.at = 0; render(); fdLoad().then(render); return;
    case 'fdMore': fdLoad(true).then(render); render(); return;
    case 'fdPlay': FD.play[+v] = 1; break;
    case 'fdLike': {
      const x = FD.posts.find((p) => p.id === +v); if (!x) return; x.liked = !x.liked; x.likes = Math.max(0, (x.likes || 0) + (x.liked ? 1 : -1));
      el.classList.toggle('on', x.liked); el.setAttribute('aria-pressed', x.liked); el.querySelector('span').textContent = x.likes || '';         // بلا إعادة رسم: لا يتوقف فيديو يعمل
      api('POST', '/v1/posts/' + x.id + '/like', { on: x.liked ? 1 : 0 }).then((j) => { x.likes = j.likes; el.querySelector('span').textContent = j.likes || ''; }).catch((er) => { x.liked = !x.liked; x.likes = Math.max(0, x.likes + (x.liked ? 1 : -1)); toast(er.net ? 'لا اتصال بالإنترنت' : er.message); });
      return;
    }
    case 'fdCm': sheet = { t: 'cm', pid: +v }; delete FD.cm[+v]; fdComments(+v); break;
    case 'fdCmSend': {
      const t = $('#cmIn'), txt = (t && t.value || '').trim(), pid = sheet.pid; if (!txt) { toast('اكتب تعليقاً أولاً'); return; } if (V.busy) return;
      S.fdAnon = !!($('#cmAnon') || {}).checked; const name = S.fdAnon ? 'مراجع' : String(S.p.name || '').trim().split(/\s+/)[0] || 'مراجع';
      V.busy = true; el.disabled = true;
      api('POST', '/v1/posts/' + pid + '/comments', { body: txt, name }).then(() => { if ($('#cmIn')) $('#cmIn').value = ''; const x = FD.posts.find((p) => p.id === pid); if (x) x.comments = (x.comments || 0) + 1; return fdComments(pid); }).then(() => { V.busy = false; toast('نُشر تعليقك'); })
        .catch((er) => { V.busy = false; el.disabled = false; toast(er.net ? 'لا اتصال بالإنترنت' : er.message); });
      return;
    }
    case 'fdCmDel': { if (!confirm('حذف تعليقك؟')) return; const pid = sheet.pid; api('POST', '/v1/comments/' + v + '/delete', {}).then(() => { const x = FD.posts.find((p) => p.id === pid); if (x) x.comments = Math.max(0, (x.comments || 0) - 1); return fdComments(pid); }).catch((er) => toast(er.message)); return; }
    case 'habits': sheet = { t: 'habits' }; break;
    case 'achs': sheet = { t: 'achs' }; break;
    case 'cert': if (!v) return; sheet = { t: 'cert', v }; break;
    case 'certdl': certDownload(v); return;
    case 'htoggle': { if (v === 'sleep') { toast('😴 تسجيل النوم ثابت لكل العملاء ليتابعه أخصائيك'); break; } const ls = hList(), i = ls.indexOf(v); if (i >= 0) ls.splice(i, 1); else { ls.push(v); toast('أُضيفت «' + HB(v).n + '» إلى صفحتك'); } S.habits = ls; queueLog(dkey(new Date())); break; }
    case 'breathe': breathe(); return;
    case 'adhkar': adhOpen(v === 'adhkarPm' ? 'adhkarPm' : 'adhkar'); return;
    case 'hb': {
      const cv = hVal(v), x = k;
      if (v === 'steps') { if (x === 'set') { const r = prompt('عدد خطواتك اليوم:', cv || ''); if (r == null) return; const n = parseInt(numOnly(r), 10); if (!(n >= 0 && n < 100000)) { toast('اكتب رقماً صحيحاً'); return; } hSet(v, n); } else hSet(v, Math.max(0, (cv || 0) + (+x))); }
      else if (v === 'sleep') { hSet(v, cv === +x ? null : +x); if (cv === +x) hSet('sleepQ', null); }
      else if (v === 'sleepQ') hSet(v, cv === x ? null : x);
      else if (v === 'veg') hSet(v, cv === +x + 1 ? +x : +x + 1);
      else if (v === 'sugar' || v === 'kitchen') hSet(v, cv === +x ? null : +x);
      else if (v === 'move') hSet(v, (cv || 0) === (+x + 1) * 10 ? +x * 10 : (+x + 1) * 10);
      else if (v === 'mindful') { const a = (cv || []).slice(), i = a.indexOf(+x); i < 0 ? a.push(+x) : a.splice(i, 1); hSet(v, a); }
      else if (v === 'coffee') hSet(v, x === 'z' ? (cv === 0 ? null : 0) : cv === +x + 1 ? +x : +x + 1);
      else if (v === 'social' || v === 'sunset' || v === 'meds' || v === 'sunlight' || v === 'reading' || v === 'stretch') hSet(v, cv === +x ? null : +x);
      else if (v === 'gratitude' || v === 'breaks' || v === 'postwalk') hSet(v, cv === +x + 1 ? +x : +x + 1);
      const hh = HB(v); if (hh && !(cv != null && hh.ok(cv)) && hOkDay(v)) { if (CHEER[v]) setTimeout(() => celebrate(v), 50); else toast(hh.ic + ' أحسنت! أنجزت «' + hh.n + '» اليوم'); }
      break;
    }
    case 'medAdd': S.rem = Object.assign({ water: false, meals: false }, S.rem); S.rem.meds = (S.rem.meds || []).concat([{ n: '', t: '20:00' }]).slice(0, MEDMAX); save(); remSync(true); break;
    case 'medDel': if (S.rem && S.rem.meds) { S.rem.meds.splice(+v, 1); if (!S.rem.meds.length) S.rem.med = false; save(); remSync(true); } break;
    case 'sdStart': S.sd = { st: dkey(new Date()), dn: {} }; V.sd = 0; break;
    case 'sdLater': S.sd = Object.assign(S.sd || {}, { hide: now() }); break;
    case 'sdOpen': V.sd = +v; break;
    case 'chGo': V.chi = +v; V.chp = 1; setTimeout(() => { V.chp = 0; }, 4000); break;
    case 'mvOpen': V.mv = 1; V.mvl = null; break;
    case 'mvX': V.mv = 0; break;
    case 'mvLv': V.mvl = +v; break;
    case 'mvJoin': S.mv = { l: V.mvl == null ? 2 : V.mvl, st: dkey(new Date()), dn: {} }; V.mvl = null; toast('انضممت! التحدي على شاشتك الرئيسية'); break;
    case 'mvQuit': if (confirm('إيقاف التحدي؟ سيُحذف تقدّمك فيه.')) { S.mv = null; V.mv = 0; } break;
    case 'mvDone': { const f = mvFocus(); if (f < 0 || !mvSt()) break; S.mv.dn[f] = now(); if (mvN() >= 7) { S.mv.fin = now(); const c = mvAchieve(); setTimeout(() => celebrateAch(c), 80); } else toast('✓ أحسنت! تبقى ' + (7 - mvN()) + ' أيام'); break; }
    case 'sdX': V.sd = null; break;
    case 'sdDay': { const i = +v; if (i > sdAvail()) { toast('تُفتح عادة هذا اليوم في موعدها: خطوة كل يوم.'); return; } V.sd = i; break; }
    case 'sdTask': { const i = V.sd, dn = (S.sd.dn[i] = S.sd.dn[i] || { t: [], n: '' }); if (dn.ok) break; dn.t[+v] = dn.t[+v] ? 0 : 1; break; }
    case 'chpJoin': { if (v === 'kh') { S.cpk = now(); V.cpk = 0; V.khg = { i: 0, guest: false }; break; } if (v === 'sd') { S.sd = { st: dkey(new Date()), dn: {} }; } else if (v === 'mv') { S.mv = { l: 2, st: dkey(new Date()), dn: {} }; } S.cpk = now(); V.cpk = 0; toast('انضممت! التحدي على شاشتك الرئيسية'); break; }
    case 'chpSkip': S.cpk = now(); V.cpk = 0; break;
    case 'sdDone': { const i = V.sd, x = SD7[i], dn = (S.sd.dn[i] = S.sd.dn[i] || { t: [], n: '' }); if (dn.ok || !x.t.every((t, j) => dn.t[j])) break; dn.ok = now();
      if (SD7.every((y, j) => sdDone(j))) { S.sd.fin = now(); const c = sdAchieve(); V.sd = null; setTimeout(() => celebrateAch(c), 80); }
      else { toast('أحسنت! أتممتَ عادة «' + x.n + '».'); if (navigator.vibrate) try { navigator.vibrate([20, 40, 30]); } catch (e) { } } break; }
    case 'hfNew': V.hf = { k: v, d: {} }; break;
    case 'hfX': V.hf = null; break;
    case 'hfTog': S.hfSend = el.checked ? 1 : 0; break;
    case 'hfSendAll': { [['hmeas', S.meas], ['hinb', S.inb], ['hlab', S.labs]].forEach((a) => (a[1] || []).forEach((q) => { if (q.s === 0) hfSend(a[0], q); })); toast('أُرسلت إلى أخصائيك'); break; }
    case 'hfSave': { const o = hfCollect(); if (!o) { toast(V.hf.k === 'lab' ? 'اكتب اسم الفحص ونتيجته.' : 'اكتب قياساً واحداً على الأقل بقيمة صحيحة.'); return; }
      const kind = { meas: 'hmeas', inb: 'hinb', lab: 'hlab' }[V.hf.k], key = { meas: 'meas', inb: 'inb', lab: 'labs' }[V.hf.k]; o.s = 0; S[key] = (S[key] || []).concat([o]).slice(-120); if (S.hfSend !== 0) hfSend(kind, o); V.hf = null; toast(S.hfSend === 0 ? 'حُفظ على جوالك فقط.' : 'حُفظ وأُرسل إلى أخصائيك.'); break; }
    case 'setupRel': { const U = V.setup; U.rel = v; break; }
    case 'setupTog': { V.setup.on[v] = el.checked ? 1 : 0; break; }
    case 'setupGo': setupApply(false); break;
    case 'setupSkip': setupApply(true); break;
    case 'relSet': { S.p.rel = v; if (v !== 'م') { S.rem = Object.assign({ water: false, meals: false }, S.rem, { pray: false, adhAm: false, adhPm: false, sal: false }); } remSync(true); toast(v === 'م' ? 'فعّل مواقيت الصلاة والأذكار من «التذكيرات»' : 'أُخفيت المحتويات الدينية'); break; }
    case 'whOpen': whOpen('card'); break;
    case 'whFavOpen': { const [c, m] = v.split('_').map(Number), w = whs(); w.cat = c; w.idx = m; whOpen('card'); break; }
    case 'whTog': whs().on = el.checked; break;
    case 'whQ': whs().noQ = el.checked; break;
    case 'whNat': { const w = whs(); w.nat = v; S.p.nat = v; break; }
    case 'theme': if (window.HxTheme) { HxTheme.set(v, el.querySelector('.hx-pv')); document.querySelectorAll('.hx-th').forEach((b) => { const on = b.dataset.v === v; b.setAttribute('aria-checked', String(on)); const l = b.querySelector('.hx-tl'); if (l) l.textContent = l.textContent.replace(' ✓', '') + (on ? ' ✓' : ''); }); applyThemeIcons(v); } return;
    case 'radio': radToggle(); return;
    case 'sndt': snd().on = snd().on ? 0 : 1; snd().ask = 1; if (snd().on) sndPlay(); else sndStop(); break;
    case 'sndask': snd().ask = 1; if (+v) { snd().on = 1; sndPlay(); } break;
    case 'sub': S.tab = v; if (v === 'feed' && now() - FD.at > 60000) fdLoad().then(render); break;
    case 'tab': V.tp = (TGRP.find((x) => x[3].includes(v)) || [])[0]; setTimeout(() => { V.tp = null; }, 500); S.tab = v; if (v === 'feed' && now() - FD.at > 60000) fdLoad().then(render); break;
    case 'pt': S.pt = v; break;
    case 'wkday': S.wd = +v; break;
    case 'lg': V.lg = v; break;
    case 'ls': V.ls = v; V.lg = ''; break;
    case 'lib': { sheet = { t: 'lib', i: +v }; const e = libAll()[+v]; if (e) wlInit(exKey(e), e); break; }
    case 'wex': { sheet = { t: 'wex', k: v }; const [di, ei] = v.split('_').map(Number), d = S.work.days.find((x) => x.d === di), e = d && d.ex[ei]; if (e) wlInit(exKey(e), e); break; }
    case 'wlstep': { const [i, f, dl2] = v.split('|'), q = V.wl.sets[+i]; if (!q) break; const cur = parseFloat(numOnly(q[f])) || 0, nx = Math.max(0, Math.round((cur + parseFloat(dl2)) * 100) / 100); q[f] = nx ? String(nx) : ''; break; }
    case 'wladd': V.wl.sets.push(Object.assign({}, V.wl.sets[V.wl.sets.length - 1] || { w: '', r: '' }, { r: '' })); break;
    case 'wldel': if (V.wl.sets.length > 1) V.wl.sets.pop(); break;
    case 'wlrep': { const l = wlLast(V.wl.k); if (l) V.wl.sets = l.sets.map((x) => ({ w: x.w > 0 ? String(x.w) : '', r: String(x.r) })); break; }
    case 'wlsave': {
      const ss = V.wl.sets.map((x) => ({ w: Math.min(500, parseFloat(numOnly(x.w)) || 0), r: Math.min(1000, Math.round(parseFloat(numOnly(x.r)) || 0)) })).filter((x) => x.r > 0); if (!ss.length) { toast('اكتب عدّات مجموعة واحدة على الأقل.'); return; }
      const k = V.wl.k, t = dkey(new Date()), prev = wlogs(k).filter((x) => x.d !== t), bestPrev = prev.reduce((m, x) => Math.max(m, wlCalc(x.sets).e1, wlTop(x.sets) ? wlTop(x.sets).w : 0), 0), now1 = wlCalc(ss).e1, topW = (wlTop(ss) || { w: 0 }).w;
      S.wlogs = S.wlogs || {}; S.wlogs[k] = (S.wlogs[k] || []).filter((x) => x.d !== t).concat([{ ts: now(), d: t, sets: ss }]).slice(-40); if (sheet.t === 'wex') { const [di, ei] = sheet.k.split('_'); S.wlog = S.wlog || {}; (S.wlog[t] = S.wlog[t] || {})[di + '_' + ei] = 1; }
      if (S.hfSend !== 0) send({ t: 'wlog', n: k, d: t, sets: ss }); const pr = prev.length && (now1 > bestPrev + 0.01 || topW > bestPrev + 0.01); toast(pr ? '🏆 رقم جديد! حُفظ أداؤك' : '✓ حُفظ في سجلك — تراه المرة القادمة'); if (navigator.vibrate) try { navigator.vibrate([20, 40, 30]); } catch (e) { } break; }

    case 'wdone': { const k = dkey(new Date()); S.wlog = S.wlog || {}; const o = S.wlog[k] = S.wlog[k] || {}; if (o[v]) delete o[v]; else o[v] = 1; break; }
    case 'shk': { S.shopOk = S.shopOk || {}; if (S.shopOk[v]) delete S.shopOk[v]; else S.shopOk[v] = now(); break; }
    case 'shreset': S.shopOk = {}; break;
    case 't2Try': S.ui = Object.assign({}, S.ui, { today2: true, t2Off: 0 }); S.tab = 'today'; toast('هذا «اليوم» الجديد. ترجع إلى الشكل الحالي من «الإعدادات»'); break;
    case 't2Later': S.ui = Object.assign({ today2: false }, S.ui, { t2Later: now() }); break;
    case 'fsSet': S.ui = Object.assign({}, S.ui, { fs: [1, 1.15, 1.3].indexOf(+v) >= 0 ? +v : 1 }); break;
    case 'logOpen': sheet = { t: 'daylog' }; break;
    case 'wEdit': { sheet = null; render(); const w = $('#wrow') || $('[data-hb="water"]'); if (w && w.scrollIntoView) w.scrollIntoView({ block: 'center' }); return; }
    case 'mealOpen': V.openMeal = V.openMeal === +v ? null : +v; V.mealMore = null; break;
    case 'mealMore': V.mealMore = V.mealMore === +v ? null : +v; break;
    case 'waitAll': sheet = { t: 'wait', all: v === 'all' }; break;
    case 'swapGo': S.tab = 'plan'; break;                                          // «بدّلت صنف»: التبديل من «خطتي»
    case 'wdg': sheet = { t: 'wdg', k: v }; break;                                  // 2.50: الويدجت
    case 'wdgLib': sheet = { t: 'wdgLib', c: v || 'all' }; break;
    case 'wdgCat': if (sheet && sheet.t === 'wdgLib') sheet.c = v; break;
    case 'wdgEdit': sheet = { t: 'wdgEdit' }; break;
    case 'wdgTog': wdgTog(v); save(); break;
    case 'wdgUp': case 'wdgDn': wdgMove(v, a === 'wdgUp' ? -1 : 1); save(); break;
    case 'wdgReset': delete S.hw; save(); toast('رجعت رئيسيتك للترتيب الافتراضي'); break;
    case 'waitOpen': sheet = { t: 'wait', k: v }; break;
    case 'hbSheet': sheet = { t: 'hb' }; break;
    case 'remG': { const O = V.remOpen || (V.remOpen = {}); O[v] = !O[v]; break; }

    case 'day': S.day = +v; break;
    case 'ck': { const L = dl(TODAY); L.ck[v] = !L.ck[v]; if (!L.ck[v]) delete L.ck[v]; queueLog(dkey(new Date())); if (L.ck[v]) zzAfterCk(+String(v).split('_')[0]); break; }
    case 'mtOpen': V.mtE = {}; sheet = { t: 'mt' }; break;
    case 'mtSave': { const r = mtRead(), base = {}; mtNames().forEach(([n, t0]) => { base[n] = t0; }); S.mt = {}; Object.keys(r).forEach((n) => { if (r[n] !== base[n]) S.mt[n] = r[n]; }); S.rem = Object.assign({ water: false, meals: false }, S.rem, { meals: true }); sheet = null; save(); remSync(true); toast('✓ حُفظت مواعيد وجباتك، وسيصلك التذكير في موعد كل وجبة'); break; }
    case 'mtReset': S.mt = {}; sheet = null; save(); remSync(true); toast('رجعت لمواعيد أخصائيك'); break;
    case 'plOpen': S.tab = 'plan'; S.pt = 'day'; V.plOff = 0; break;
    case 'plOff': V.plOff = Math.max(-6, Math.min(0, (V.plOff || 0) + +v)); break;
    case 'plTog': { const k = dkey(new Date(now())), P = plDay(k), x = P.items.find((y) => y.id === v); if (x) { x.done = x.done ? 0 : 1; V.plNew = x.done ? k + '_' + x.id : ''; setTimeout(() => { V.plNew = ''; }, 900); queueLog(k); } break; }
    case 'plAdd': case 'plIdea': { const t = (a === 'plIdea' ? v : (($('#plIn') || {}).value || '')).trim().slice(0, 80); if (!t) break; const k = dkey(new Date(now())), P = plDay(k); if (P.items.length >= 20) { toast('20 هدفاً تكفي ليوم واحد'); break; } P.items.push({ id: 'u' + now().toString(36) + Math.random().toString(36).slice(2, 5), t, done: 0 }); queueLog(k); if (a === 'plAdd') setTimeout(() => { const i = $('#plIn'); if (i) i.focus(); }, 40); break; }
    case 'plDel': { const k = dkey(new Date(now())), P = plDay(k); P.items = P.items.filter((y) => y.id !== v); queueLog(k); break; }
    case 'plHide': { const k = dkey(new Date(now())), P = plDay(k); P.hide[v] = 1; queueLog(k); break; }
    case 'plUnhide': { const k = dkey(new Date(now())), P = plDay(k); P.hide = {}; queueLog(k); break; }
    case 'plGo': if (v === 'habits') sheet = { t: 'hb' }; else if (v === 'move') sheet = { t: 'daylog' }; else { S.pt = 'meals'; S.day = TODAY; if (v === 'water') setTimeout(() => { const w = document.getElementById('wrow'); if (w) w.scrollIntoView({ block: 'center' }); }, 60); } break;
    case 'wpre': { const L = dl(TODAY), si = +v; L.wp = L.wp || {}; if (L.wp[si]) { delete L.wp[si]; L.water = Math.max(0, (L.water || 0) - 2); } else { L.wp[si] = 1; L.water = Math.min(24, (L.water || 0) + 2); } queueLog(dkey(new Date())); break; }
    case 'adhOpen': S.tab = 'plan'; S.day = TODAY; break;
    case 'whole': { const L = dl(TODAY), s = dayPlan(TODAY).slots[+v], all = s.lines.every((l, li) => L.ck[v + '_' + li]); s.lines.forEach((l, li) => { if (all) delete L.ck[v + '_' + li]; else L.ck[v + '_' + li] = 1; }); delete L.skip[v]; queueLog(dkey(new Date())); if (!all) zzAfterCk(+v); break; }
    case 'skip': { const L = dl(TODAY); L.skip[v] = !L.skip[v]; if (L.skip[v]) dayPlan(TODAY).slots[+v].lines.forEach((l, li) => delete L.ck[v + '_' + li]); else delete L.skip[v]; queueLog(dkey(new Date())); break; }
    case 'water': { const was = hOkDay('water'), L = dl(TODAY); L.water = L.water === +v ? +v - 1 : +v; queueLog(dkey(new Date())); if (!was && hOkDay('water') && hList().indexOf('water') >= 0) setTimeout(() => celebrate('water'), 50); else if (ZZ_ON() && L.water === +v) setTimeout(() => Zizo.say({ prop: 'water', mouth: 'smile', anim: 'jump' }, 'كوب ' + L.water + ' من ' + hWaterGoal() + ' 💧', 2600), 60); break; }
    case 'zzTap': { if (!window.Zizo) break; V.zzN = (V.zzN || 0) + 1; if (V.zzN > 3) { V.zzN = 0; Zizo.say({ eyes: 'sleep', mouth: 'calm', zzz: 1, anim: 'sleep' }, 'هششش… زيزو نايم شوية 😴', 2600); } else Zizo.say({ eyes: 'happy', mouth: 'laugh', anim: 'laugh' }, ZZ_LAUGH[Math.floor(Math.random() * ZZ_LAUGH.length)], 3000); return; }
    case 'zzTog': { S.zzOff = !el.checked; if (S.zzOff && window.Zizo) Zizo.hide(); break; }
    case 'swap': if ((dayPlan(TODAY) || {}).free) break; sheet = { t: 'swap', k: v }; break;      // 2.93: لا استبدال في أيام التوزيع الحر
    case 'doswap': { const L = dl(TODAY); if (v) { L.sw[sheet.k] = v; L.ck[sheet.k] = 1; toast('تم التبديل، وسيعرف أخصائيك.'); } else delete L.sw[sheet.k]; sheet = null; queueLog(dkey(new Date())); break; }
    case 'note': sheet = { t: 'note', si: +v }; break;
    case 'allDay': { const L = dl(TODAY), dp = dayPlan(TODAY); dp.slots.forEach((sl, si) => { if (L.skip[si]) return; sl.lines.forEach((l, li) => { L.ck[si + '_' + li] = 1; }); }); queueLog(dkey(new Date())); toast('أحسنت! سُجّل التزامك باليوم كله'); break; }
    case 'wAdd': { const L = dl(TODAY); L.water = Math.max(0, Math.min(24, (L.water || 0) + (+v))); queueLog(dkey(new Date())); break; }
    case 'walkMin': case 'walkSteps': { const L = dl(TODAY), f = a === 'walkMin' ? 'walkMin' : 'steps'; L.h = L.h || {}; if (+L.h[f] === +v) delete L.h[f]; else L.h[f] = +v; queueLog(dkey(new Date())); break; }
    case 'off': { const L = dl(TODAY); L.off = L.off || {}; if (L.off[v]) delete L.off[v]; else L.off[v] = 1; queueLog(dkey(new Date())); break; }
    case 'yAll': case 'ySub': { const y = yKey(), yd = new Date(now() - 864e5).getDay(), L = (S.log[y] = S.log[y] || { ck: {}, sw: {}, note: {}, skip: {}, water: 0 }); if (a === 'yAll') dayPlan(yd).slots.forEach((sl, si) => { if (!L.skip[si]) sl.lines.forEach((l, li) => { L.ck[si + '_' + li] = 1; }); }); L.sub = now(); clearTimeout(logT[y]); sendLog(y); save(); toast('وصل تسجيل أمس ✓ — هذا جدول اليوم'); break; }
    case 'panGo': V.panD = JSON.parse(JSON.stringify(S.pantry || {})); delete V.panD.at; V.pan = 0; V.panC = 0; V.panQ = ''; break;
    case 'panX': V.pan = null; break;
    case 'panC': V.panC = +v; V.panQ = ''; break;
    case 'panF': { const t = panMeals()[V.pan][0], m = V.panD[t] = V.panD[t] || {}; m[v] = !m[v] ? 'h' : m[v] === 'h' ? 'c' : null; if (!m[v]) delete m[v]; break; }
    case 'panNoS': V.panD.noS = !V.panD.noS; break;
    case 'panB': V.pan = Math.max(0, V.pan - 1); V.panC = 0; V.panQ = ''; break;
    case 'panN': { if (V.pan < panMeals().length - 1) { V.pan++; V.panC = 0; V.panQ = ''; break; } const P = V.panD; P.at = now(); S.pantry = P; V.pan = null; send({ t: 'pantry', p: { B: P.B || {}, L: P.L || {}, D: P.D || {}, S: P.noS ? {} : P.S || {} }, noS: !!P.noS, at: P.at }); save(); toast('وصلت قائمة المتوفر لأخصائيك ✓'); break; }
    case 'pfGo': V.pfA = {}; V.pf = 0; break;
    case 'pfX': V.pf = null; S.planAt = now(); save(); break;
    case 'pfO': { pfKeep(); const q = pfQs(V.pfA)[V.pf]; if (q.many) { const arr = V.pfA[q.k] = V.pfA[q.k] || [], j = arr.indexOf(v); j < 0 ? arr.push(v) : arr.splice(j, 1); } else { V.pfA[q.k] = v; if (!q.other && V.pf < pfQs(V.pfA).length - 1) V.pf++; } break; }
    case 'pfDay': { const arr = V.pfA.trD = V.pfA.trD || [], j = arr.indexOf(+v); j < 0 ? arr.push(+v) : arr.splice(j, 1); arr.sort(); break; }
    case 'pfB': pfKeep(); V.pf = Math.max(0, V.pf - 1); break;
    case 'pfN': { pfKeep(); if (V.pf < pfQs(V.pfA).length - 1) { V.pf++; break; } const a = V.pfA; S.prof = { at: now(), a }; V.pf = null; send({ t: 'prof', ans: a }); save(); toast('شكراً! وصل ملفك لأخصائيك ✓'); break; }
    case 'wkGo': sheet = null; V.wk = 1; V.wkD = {}; break;
    case 'mqEdit': V.mqE = mqSet() ? Object.assign({}, S.mq) : { d: 5, t: '08:00' }; break;
    case 'mqD': { const U = V.setup ? (V.setup.mq = V.setup.mq || { d: 5, t: '08:00' }) : V.mqE; if (U) U.d = +v; break; }
    case 'mqSave': if (V.mqE) { S.mq = { d: V.mqE.d, t: V.mqE.t }; S.rem = Object.assign({}, S.rem); if (S.rem.mq === undefined) S.rem.mq = true; V.mqE = null; save(); remSync(true); toast('✓ حُفظ موعد قياسك: ' + DATA.dayNames[S.mq.d] + ' ' + hm12(S.mq.t)); } break;
    case 'postOpen': V.post = { k: v === 'b' ? 'b' : 'w', when: 1, why: '' }; sheet = { t: 'post' }; break;
    case 'postWhen': if (V.post) V.post.when = +v; break;
    case 'postWhy': if (V.post) V.post.why = V.post.why === MQ_REASONS[+v] ? '' : MQ_REASONS[+v]; break;
    case 'postGo': {
      const P = V.post, nt = ($('#postNote') || {}).value || ''; if (!P) break; if (!P.why && !nt.trim()) { toast('اختر سبباً أو اكتب ملاحظة'); return; }
      const tt = (S.mq && S.mq.t) || '08:00', [hh, mm] = tt.split(':').map(Number), d = new Date(); d.setDate(d.getDate() + P.when); d.setHours(hh, mm, 0, 0); const until = d.getTime(), note = nt.trim().slice(0, 200);
      S.mqSn = S.mqSn || {}; S.mqSn[P.k] = { until, why: P.why, note, ts: now() }; S.post = (S.post || []).concat([{ k: P.k, why: P.why, note, until, ts: now() }]).slice(-20);
      send({ t: 'qpost', k: P.k, why: P.why, note, until, ts: now() }); sheet = null; V.post = null; save(); remSync(true); toast('أُجّل إلى ' + mqFmt(until) + ' وعرف أخصائيك'); break;
    }
    case 'wkX': V.wk = 0; break;
    case 'wkPic': { const kind = v; V.wkD.w = $('#wkW').value; V.wkD.waist = $('#wkWs').value; picFile(async (f) => { try { V.wkD[kind] = await picPrep(f); render(); } catch (e) { toast(e.message); } }); break; }
    case 'wkSend': {
      const w = parseFloat(numOnly($('#wkW').value)), ws = parseFloat(numOnly($('#wkWs').value)); if (!(w > 20 && w < 400)) { toast('اكتب وزنك بالكيلو'); break; }
      const c = { ts: now(), w: Math.round(w * 10) / 10 }; if (ws > 30 && ws < 300) c.waist = Math.round(ws * 2) / 2; const x = V.wkD;
      S.checks = (S.checks || []).concat([c]).slice(-60); S.weights.push([c.ts, c.w]); send({ t: 'wk', w: c.w, waist: c.waist || 0, ts: c.ts });
      ['inb', 'lab'].forEach((k) => { if (x[k]) send({ t: 'wkimg', id: pid(), kind: k, img: x[k].img.split(',')[1], ts: c.ts }); });
      V.wk = 0; save(); toast('وصل قياس الأسبوع لأخصائيك ✓'); break;
    }
    case 'bdGo': V.bd = 1; V.bdD = {}; break;
    case 'bdX': V.bd = 0; break;
    case 'bdLater': S.bdSnooze = now(); save(); break;
    case 'bdPic': picFile(async (f) => { try { Object.assign(V.bdD, await picPrep(f)); render(); } catch (e) { toast(e.message); } }); break;
    case 'bdSend': { const x = V.bdD; if (!x.img) break; x.pub = !!($('#bdPub') || {}).checked; const id = pid(); S.bodies = (S.bodies || []).concat([{ id, ts: now(), th: x.th, pub: x.pub }]).slice(-24); send({ t: 'body', id, img: x.img.split(',')[1], pub: x.pub, ts: now() }); V.bd = 0; save(); toast('وصلت صورة التقدم لأخصائيك ✓'); break; }
    case 'avPic': picFile(async (f) => { try { const [th] = await shrink(f, [[200, 0.7]]); S.avatar = th; save(); render(); } catch (e) { toast(e.message); } }); break;
    case 'apOk': S.apConf = Object.assign({}, S.apConf, { [v]: 'ok' }); send({ t: 'apc', id: v, ok: 1, st: 'ok' }); save(); toast('أكّدت الموعد ✓ — نراك فيه'); break;
    case 'apAsk': sheet = { t: 'apr', id: v, k: k === 'no' ? 'no' : 'chg', why: '', note: '' }; render(); break;
    case 'apK': aprKeep(); sheet.k = v === 'no' ? 'no' : 'chg'; render(); break;
    case 'apWhy': aprKeep(); sheet.why = sheet.why === v ? '' : v; render(); break;
    case 'apSend': { aprKeep(); const x = sheet; if (!x || !x.id) break; const note = String(x.note || '').trim().slice(0, 200), why = AP_WHY.includes(x.why) ? x.why : '';
      if (!why && !note) { toast('اختار سبب أو اكتبه'); break; }
      const pd = x.k === 'chg' && /^\d{4}-\d{2}-\d{2}$/.test(x.pd || '') ? x.pd : '', pt = x.k === 'chg' && /^\d{2}:\d{2}$/.test(x.pt || '') ? x.pt : '';
      S.apConf = Object.assign({}, S.apConf, { [x.id]: x.k }); S.apWhy = Object.assign({}, S.apWhy, { [x.id]: { why, note, pd, pt } });
      send({ t: 'apc', id: x.id, ok: 0, st: x.k, why, note: [why, note, pd || pt ? 'يقترح ' + [pd, pt].filter(Boolean).join(' ') : ''].filter(Boolean).join(' — '), txt: note, pd, pt }); save(); sheet = null;
      toast(x.k === 'no' ? 'وصل اعتذارك لأخصائيك' : 'وصل طلب التأجيل لأخصائيك'); render(); break; }
    case 'apUndo': { const o = Object.assign({}, S.apConf); delete o[v]; S.apConf = o; const w = Object.assign({}, S.apWhy); delete w[v]; S.apWhy = w; const a = (S.appts || []).find((q) => q.id === v); if (a) a.conf = ''; save(); render(); break; }
    case 'apChg': { const note = (prompt('ما الوقت الأنسب لك؟ (اختياري)') || '').trim().slice(0, 200); S.apConf = Object.assign({}, S.apConf, { [v]: 'chg' }); send({ t: 'apc', id: v, ok: 0, note }); save(); toast('وصل طلب تغيير الموعد لأخصائيك'); break; }
    case 'refShare': { const t = 'أتابع نظامي الغذائي مع ' + S.dname + ' على «زنها». استعمل كود دعوتي ' + S.pts.ref + ' عند اشتراكك.'; if (navigator.share) navigator.share({ text: t }).catch(() => { }); else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('نُسخت رسالة الدعوة')); break; }
    case 'subDay': { const L = dl(TODAY), t = $('#offT'); if (t) L.offT = t.value.trim().slice(0, 500); L.sub = Date.now(); logNow(TODAY); if (sheet && sheet.t === 'daylog') sheet = null; toast('وصل تسجيل اليوم لأخصائيك ✓'); break; }
    case 'qnote': { const t = $('#noteIn'); t.value = (t.value ? t.value + ' • ' : '') + v; t.focus(); return; }
    case 'savenote': { const t = $('#noteIn').value.trim().slice(0, 500), L = dl(TODAY); if (t) L.note[sheet.si] = t; else delete L.note[sheet.si]; sheet = null; queueLog(dkey(new Date())); toast('حُفظت الملاحظة وتصل أخصائيك.'); break; }
    case 'shop': S.pt = 'shop'; S.tab = 'plan'; break;
    case 'healthReq': sheet = { t: 'health', cond: S.p.cond.slice(), allg: S.p.allg.slice() }; break;
    case 'htog': { const arr = sheet[k], i = arr.indexOf(v); i < 0 ? arr.push(v) : arr.splice(i, 1); el.classList.toggle('on'); return; }
    case 'sendhealth': S.pending = sheet.cond.concat(sheet.allg); if (!S.pending.length) S.pending = ['لا حالات']; send({ t: 'health', cond: sheet.cond, allg: sheet.allg }); sheet = null; toast('أُرسل الطلب، ولن تتغير خطتك قبل اعتماد أخصائيك.'); break;
    case 'weigh': { const w = parseFloat(numOnly(($('#wIn') || {}).value || '')); if (!(w > 25 && w < 300)) { toast('اكتب وزناً صحيحاً بالكيلوجرام.'); return; } const r = Math.round(w * 10) / 10, today = dkey(new Date()); S.weights = S.weights.filter((x) => dkey(new Date(x[0])) !== today).concat([[now(), r]]); send({ t: 'weight', w: r }); toast('سُجّل وزنك ' + r + ' كجم ويصل أخصائيك.'); break; }
    case 'close': sheet = null; if (S && S.__tmp) S = null; break;
    default: return;
  }
  render();
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.act === 'pickmeal' && t.value) { const arr = S.p[t.dataset.k][t.dataset.v]; if (!arr.includes(t.value)) arr.push(t.value); render(); }
  if (t.dataset.act === 'consent') { S.consent = t.checked; render(); }
  if (t.dataset.t2) { S.ui = Object.assign({}, S.ui, { today2: t.checked, t2Off: t.checked ? 0 : 1 }); save(); render(); toast(t.checked ? 'فُعّل الشكل الجديد لـ«اليوم»' : 'رجعت إلى الشكل الحالي لـ«اليوم»'); }
  if (t.dataset.rem) {
    S.rem = Object.assign({ water: false, meals: false }, S.rem); S.rem[t.dataset.rem] = t.checked; if (t.dataset.rem === 'med' && t.checked && !(S.rem.meds || []).length) S.rem.meds = [{ n: '', t: '08:00' }]; save();
    const MSG = { water: 'سيصلك تذكير الماء كل ساعتين 💧', meals: 'سيصلك تذكير مواعيد وجباتك 🍽', adhAm: 'سيصلك تذكير أذكار الصباح 📿', adhPm: 'سيصلك تذكير أذكار المساء 🌙', med: 'سيصلك تذكير موعد الدواء 💊', pray: 'اختر مدينتك لتصلك مواقيت الصلاة 🕌', sal: 'سيصلك تذكير الصلاة على النبي ﷺ', quiet: 'لا تذكيرات في ساعات الهدوء (عدا الدواء والمواعيد) 🌙' };
    (t.checked && pushState() !== 'on' ? pushSetup(true) : Promise.resolve(pushState())).then((st) => { if (t.checked && st !== 'on') toast(st === 'denied' ? 'الإشعارات محظورة من إعدادات المتصفح — فعّلها ليصلك التذكير' : 'فعّل الإشعارات ليصلك التذكير والتطبيق مغلق'); return remSync(true); }).then(() => { if (t.checked && pushState() === 'on') toast(MSG[t.dataset.rem] || 'فُعّل التذكير'); render(); });
  }
  if (t.dataset.wk) { const L = dl(TODAY), n = Math.max(0, Math.min(80000, Math.round(+numOnly(t.value) || 0))); L.h = L.h || {}; if (n) L.h[t.dataset.wk] = n; else delete L.h[t.dataset.wk]; queueLog(dkey(new Date())); save(); render(); }
  if (t.id === 'offT') { const L = dl(TODAY); L.offT = t.value.trim().slice(0, 500); queueLog(dkey(new Date())); save(); }
  if (t.id === 'hf_n' && V.hf) { V.hf.d.n = t.value; V.hf.d.u = undefined; V.hf.d.v = ($('#hf_v') || {}).value; render(); return; }
  if (S && t.dataset && t.dataset.shcur != null) { S.shopCur = t.value; const o = $('#shsum'); if (o) o.outerHTML = shopSum(); save(); return; }
  if (t.id === 'setupCity' && V.setup) { V.setup.city = t.value; if (!t.value) V.setup.on.pray = 0; render(); return; }
  if (t.dataset.prcity != null && t.id === 'prCity') { S.rem = Object.assign({ water: false, meals: false }, S.rem); S.rem.prCity = t.value; save(); remSync(true); render(); toast(t.value ? 'مواقيت ' + t.value + ' ✓' : 'اختر مدينتك'); }
  if (t.dataset.remcap != null && t.id === 'remCap') { S.rem = Object.assign({ water: false, meals: false }, S.rem); S.rem.cap = +t.value || 0; save(); remSync(true); toast('حُفظ الحد الأقصى للتذكيرات'); }
  if (t.dataset.remsound) { S.rem = Object.assign({ water: false, meals: false }, S.rem); S.rem.sound = t.checked; save(); if (t.checked) almChime(); else almStop(); }
  if (t.dataset.remt) { S.rem = Object.assign({ water: false, meals: false }, S.rem); S.rem[t.dataset.remt] = t.value || ({ adhAmT: '06:00', whT: '09:00', salT: '21:00' }[t.dataset.remt] || '17:30'); save(); remSync(true).then(() => { toast('حُفظ وقت التذكير'); render(); }); }
  if (t.dataset.med) { const [f, i] = t.dataset.med.split('|'), x = (S.rem && S.rem.meds || [])[+i]; if (x) { x[f] = f === 'n' ? t.value.trim().slice(0, 40) : (t.value || '08:00'); save(); remSync(true).then(() => { if (f === 't') toast('حُفظ موعد الدواء'); }); } }
  if (t.dataset.sch) { const x = sched()[+t.dataset.sch]; x.type = t.value; if (t.value === dayTypes()[0]) { x.min = 0; x.time = ''; } else if (!x.min) { x.min = 60; x.time = x.time || '17:00'; } render(); }
});
document.addEventListener('input', (e) => {               // التقاط أولاً: تحويل الأرقام العربية قبل أي قراءة للقيمة
  const t = e.target; if (!t || t.tagName !== 'INPUT' || !(t.dataset.numf || t.dataset.tel)) return;
  const v = t.value, n = t.dataset.numf ? numOnly(v) : latin(v); if (n === v) return;
  const p = Math.max(0, (t.selectionStart == null ? n.length : t.selectionStart) - (v.length - n.length)); t.value = n; try { t.setSelectionRange(p, p); } catch (x) { }
}, true);
document.addEventListener('input', (e) => {
  if (S && e.target.dataset && e.target.dataset.sndVol != null) { snd().vol = Math.max(0, Math.min(1, (+e.target.value || 0) / 100)); if (SND.playing) sndGain(sndTarget()); return; }
  if (S && e.target.dataset && e.target.dataset.mqt != null) { const U = V.setup ? (V.setup.mq = V.setup.mq || { d: 5, t: '08:00' }) : V.mqE; if (U) U.t = e.target.value; return; }
  if (S && e.target.dataset && e.target.dataset.lq != null) { const q = e.target.value.trim().toLowerCase(); document.querySelectorAll('.lbi').forEach((r) => { r.hidden = !!q && (r.dataset.q || '').indexOf(q) < 0; }); document.querySelectorAll('.lbf').forEach((f) => { f.hidden = !!q && !f.querySelector('.lbi:not([hidden])'); if (q) f.open = true; }); return; }
  if (S && V.wl && e.target.dataset && e.target.dataset.wl != null) { const [i, f] = e.target.dataset.wl.split('|'); if (V.wl.sets[+i]) V.wl.sets[+i][f] = e.target.value; const o = $('#wlsum'); if (o) o.outerHTML = wlSum(); return; }
  if (S && e.target.dataset && e.target.dataset.px != null) { const v = parseFloat(numOnly(e.target.value)); S.shopPx = S.shopPx || {}; if (v > 0 && v < 1e7) S.shopPx[e.target.dataset.px] = Math.round(v * 100) / 100; else delete S.shopPx[e.target.dataset.px]; const o = $('#shsum'); if (o) o.outerHTML = shopSum(); save(); return; }
  if (S && e.target.dataset && e.target.dataset.shbud != null) { const v = parseFloat(numOnly(e.target.value)); S.shopBud = v > 0 && v < 1e8 ? Math.round(v) : 0; const o = $('#shsum'); if (o) o.outerHTML = shopSum(); save(); return; }
  if (e.target.id === 'sdNote' && V.sd != null && S.sd) { const dn = (S.sd.dn[V.sd] = S.sd.dn[V.sd] || { t: [], n: '' }); dn.n = e.target.value.slice(0, 600); }
  if (V.hf && e.target.id && e.target.id.startsWith('hf_')) V.hf.d[e.target.id.slice(3)] = e.target.value;       // ما يكتبه العميل يبقى إن أُعيد الرسم
  const t = e.target;
  if (t.dataset.tlq === 'all') { const q = t.value.trim(); let hit = 0; document.querySelectorAll('.tlg').forEach((sec) => { let h = 0; sec.querySelectorAll('.food').forEach((b) => { b.hidden = q ? !b.textContent.includes(q) : b.classList.contains('xtra'); if (!b.hidden) h++; }); sec.hidden = !!q && !h; hit += h; const mo = sec.querySelector('.tlmo'); if (mo) mo.hidden = !!q; }); const nn = document.querySelector('.tlnone'); if (nn) nn.hidden = !q || !!hit; return; }   // 2.70 بحث في كل المجموعات
  if (t.dataset.tlq) { const q = t.value.trim(), sec = t.closest('.tlsec'); if (sec) sec.querySelectorAll('.food').forEach((b) => { b.hidden = q ? !b.textContent.includes(q) : b.classList.contains('xtra'); }); return; }   // بحث أصناف القسم بلا إعادة رسم
  if (t.dataset.qkq) { const q = t.value.trim(); if (V.qfree) V.qfree.q = q; document.querySelectorAll('.qksr').forEach((b) => { b.hidden = !!q && !b.textContent.includes(q); }); return; }   // بحث السور بلا إعادة رسم
  if (t.dataset.bind || t.dataset.cq || t.dataset.schm || t.dataset.scht) {
    if (t.dataset.bind) S.p[t.dataset.bind] = t.value; else if (t.dataset.cq) { S.p.cq = S.p.cq || {}; S.p.cq[t.dataset.cq] = t.value; } else if (t.dataset.schm) sched()[+t.dataset.schm].min = +t.value || 0; else sched()[+t.dataset.scht].time = t.value;
    save(); const btn = $('.foot .btn'); if (btn && S.screen === 'wizard') { mkForm(); btn.disabled = !stepOk(FS[S.step - 1]); }
  }
  if (t.dataset.panq) { V.panQ = t.value; const pos = t.selectionStart; render(); const n = document.getElementById('panQ'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { } } return; }
  if (t.dataset.q) { S[t.dataset.q] = t.value; const pos = t.selectionStart; render(); const n = document.getElementById(t.id); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { } } }
});
/*GRPCL*/
window.addEventListener('online', () => { V.online = true; poll(); });
window.addEventListener('offline', () => { V.online = false; render(); });
window.HissatiApp = { bk: (f) => bkTick(f), pollx: { run: () => poll(), gaps: () => ({ chat: chatGap(), main: mainGap(), idle: V.idle || 0 }), idle: (n) => { V.idle = n; } }, remapLogs, mcLeft, remItems, whDayOk, badge: () => V.badge, wheel: { dayOk: whDayOk, cats: () => whCats().map((i) => whx().cats[i].id), dia: whDia, text: (id, i) => { const ci = whx().cats.findIndex((c) => c.id === id); return whText(ci, i); }, maybe: () => { WHL.shown = false; whMaybe(); }, open: (m) => whOpen(m) }, state: () => S, toast, poll, flush, feed: () => FD, feedLoad: fdLoad, celebrateTest: (id) => celebrate(id), sound: { avail: sndAvail, quiet: sndPrayerQuiet, times: prNow, playing: () => SND.playing, state: () => (SND.ctx ? SND.ctx.state : 'none'), vol: () => snd().vol, level: () => { if (!SND.an) return 0; const b = new Float32Array(SND.an.fftSize); SND.an.getFloatTimeDomainData(b); let t = 0, pk = 0; for (const x of b) { t += x * x; pk = Math.max(pk, Math.abs(x)); } return { rms: Math.sqrt(t / b.length), peak: pk }; } },  alarm: (items) => almShow(items), alarmTick: almTick, alarmFire: almFire, remItems, render, prayTimes, khams: { portions: khPortions, range: khRange, state: khState, rel: khRel, meta: () => QM, cert: khCertCanvas, stats: khStats } };     // للاختبارات
boot();
/*AIFOOD*/
})();

document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-hxv]'); if (!b || !window.HXV) return; e.preventDefault(); e.stopPropagation(); HXV.toggle(b.dataset.hxv, (p, o) => api('POST', p, o), (er) => toast(er.message)); }, true);   // تشغيل الرسائل الصوتية

