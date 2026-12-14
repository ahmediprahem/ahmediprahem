// ================= 2.61 Nutrition Coffee — خادم الغرف اللحظي (Durable Objects داخل Worker ‏hessanu)
// - NcLobby (نسخة واحدة «lobby»): دليل الغرف (عامة وخاصة) وعدد الحاضرين والمتحدثين لحظياً.
// - NcRoom (نسخة لكل غرفة): WebSocket بالسبات (Hibernation)، الحضور، المحادثة، عناصر السبورة، التظليلات والتعليقات،
//   حالة العرض (كتاب/سبورة/محتوى + الصفحة + المقدّم)، إشارات WebRTC للصوت (Mesh بين المتصفحات)، والكتاب PDF مقسّماً في SQLite.
// - الخادم هو المرجع الوحيد للترتيب: كل تعديل يأخذ رقماً متزايداً (seq) ويُبث للجميع بنفس الترتيب، فلا تعارض بين المتصفحات.
// - الهوية من جلسة «زنها Pro» (index.mjs يتحقق ثم يمرّر البريد والاسم في ترويسات داخلية لا يصل إليها المتصفح).
// - 2.63 الضيوف: المضيف يفتح «رابط ضيوف» (gk) فيدخل أي حد من غير حساب باسم بس، لغرفة واحدة؛ هويته g:<عشوائي> وجلسته كوكي موقّع لـ /api/nc فقط.
//   المضيف يقدر يقفل الرابط في أي وقت فيخرج الضيوف فوراً، والضيف مايشوفش دليل الغرف ولا يعمل غرف ولا يستخدم المساعد.
const J = (o, s = 200, h) => new Response(JSON.stringify(o), { status: s, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, h || {}) });
const now = () => Date.now();
const rid = (n = 12) => { const a = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (const b of a) s += 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]; return s; };
export const NC = { trMax: 2400, maxBook: 150 * 1024 * 1024, chunk: 1024 * 1024, part: 8 * 1024 * 1024, maxPeers: 24, maxSpeakers: 8, maxSpeakersLk: 20, chatKeep: 400, holdGap: 20000, pollMax: 30, maxVid: 4 * 1024 * 1024 * 1024, vidIdle: 15 * 60000, vidKeep: 24 * 3600000, chMax: 60, elMax: 6000, hlMax: 3000, msgMax: 90000, txtMax: 2000 };
const COLORS = ['#3DDC97', '#F5B941', '#F27BB0', '#9B8CFF', '#5CC8FF', '#FF8A5C', '#7EE0D2', '#C9E265'];   // 2.69 ألوان ملف التصميم: المضيف نعناعي، والباقي ثابت لكل واحد طول القعدة
const TYPES = ['book', 'journal', 'case', 'open'], AUD = ['all', 'pro', 'students'], PRIV = ['public', 'invite'], PERM = ['all', 'host'];
const COMM = ['clinical', 'sports', 'pediatric', 'weight', 'research', 'community', 'general'];
// ---------- 2.62 الصوت: LiveKit Cloud (SFU) لو مضبوط، وإلا WebRTC مباشر مع TURN من Cloudflare Realtime، وحد استهلاك من التطبيق قبل نفاد الحصة المجانية
// المتغيرات (على Worker ‏hessanu، والسري منها secret): LIVEKIT_URL (wss://….livekit.cloud) وLIVEKIT_API_KEY وLIVEKIT_API_SECRET؛ CF_TURN_KEY_ID وCF_TURN_TOKEN؛
// حدود اختيارية: NC_LK_MIN_CAP (دقائق مشارك/شهر، الافتراضي ٤٥٠٠ من ٥٠٠٠ المجانية) وNC_TURN_GB_CAP (جيجا/شهر، الافتراضي ٩٠٠ من ١٠٠٠). NC_ICE_JSON بديل يدوي لخوادم ICE (تجارب أو TURN خاص).
const STUN = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
const lkOn = (env) => !!(env.LIVEKIT_URL && env.LIVEKIT_API_KEY && env.LIVEKIT_API_SECRET);
const month = () => new Date().toISOString().slice(0, 7);
const num = (v, d) => (v === undefined || v === null || String(v).trim() === '' || isNaN(+v) ? d : Math.max(0, +v));      // «0» = إيقاف الخدمة، مش القيمة الافتراضية
const lkCap = (env) => num(env.NC_LK_MIN_CAP, 4500), turnCap = (env) => num(env.NC_TURN_GB_CAP, 900) * 1e9;
const b64u = (u8) => btoa(String.fromCharCode(...new Uint8Array(u8))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const te = new TextEncoder();
import { sesMixin, SES } from './nc_ses.mjs';
export async function lkJwt(env, claims, ttl) {                    // رمز LiveKit (JWT HS256) يُوقّع هنا فقط؛ السر لا يغادر الخادم
  const t = Math.floor(now() / 1000), h = b64u(te.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))), p = b64u(te.encode(JSON.stringify(Object.assign({ iss: env.LIVEKIT_API_KEY, nbf: t - 10, exp: t + (ttl || 600) }, claims))));
  const k = await crypto.subtle.importKey('raw', te.encode(env.LIVEKIT_API_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return h + '.' + p + '.' + b64u(await crypto.subtle.sign('HMAC', k, te.encode(h + '.' + p)));
}
export async function lkCall(env, method, body) {                   // واجهة إدارة الغرف (Twirp): تحديث صلاحية الكلام، طرد، إنهاء
  if (!lkOn(env)) return null;
  try {
    const tok = await lkJwt(env, { video: { room: body.room, roomAdmin: true, roomCreate: true, roomList: true } }, 120), base = String(env.LIVEKIT_URL).replace(/^ws/, 'http').replace(/\/+$/, '');
    const r = await fetch(base + '/twirp/livekit.RoomService/' + method, { method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    return r.ok ? await r.json().catch(() => ({})) : null;
  } catch (e) { return null; }
}
// ---------- 2.65 مصفوفة الصوت: Stream ثم Daily ثم LiveKit (بالترتيب ده)، وبعدهم الاتصال المباشر بـ TURN
// السرّيات على hessanu: STREAM_API_KEY وSTREAM_API_SECRET وDAILY_API_KEY. حدود اختيارية بالدقائق/شهر: NC_ST_MIN_CAP (٣٢٠ ألف من ٣٣٣ ألف مجانية)،
// NC_DY_MIN_CAP (٩٥٠٠ من ١٠ آلاف؛ Daily مالوش حد بيقفل لوحده)، وNC_EST_PEOPLE (عدد الحاضرين المتوقع للطاولة الجديدة، الافتراضي ٦).
// القاعدة (طلب المالك): الطاولة الجديدة تروح لموفّر نجح قبل كده على شبكة المستخدم ورصيده يكفي القعدة كلها، ومع الحفاظ عند كل بديل على رصيد
// يغطي أكبر مجموعة طاولات شغالة على موفّر واحد (لو اضطرينا ننقلها مع بعض). الطاولة كلها على موفّر واحد، ولو فشل تتنقل كلها للي بعده.
export const PROV = ['st', 'dy', 'lk'];
const stOn = (env) => !!(env.STREAM_API_KEY && env.STREAM_API_SECRET), dyOn = (env) => !!env.DAILY_API_KEY;
export const provOn = (env, k) => (k === 'lk' ? lkOn(env) : k === 'st' ? stOn(env) : k === 'dy' ? dyOn(env) : false);
export const provCap = (env, k) => (k === 'lk' ? lkCap(env) : k === 'st' ? num(env.NC_ST_MIN_CAP, 320000) : k === 'dy' ? num(env.NC_DY_MIN_CAP, 9500) : 0);
const ST_TYPE = 'zenhanc', ST_SYS = 'nc-sys', sec = () => Math.floor(now() / 1000);
async function hsJwt(secret, claims) {
  const h = b64u(te.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))), p = b64u(te.encode(JSON.stringify(claims)));
  const k = await crypto.subtle.importKey('raw', te.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return h + '.' + p + '.' + b64u(await crypto.subtle.sign('HMAC', k, te.encode(h + '.' + p)));
}
export async function stCall(env, method, path, body) {             // Stream Video (REST من الخادم بس)؛ null لو فشل
  if (!stOn(env)) return null;
  try {
    const tok = await hsJwt(env.STREAM_API_SECRET, { server: true, iat: sec() - 5 });
    const r = await fetch('https://video.stream-io-api.com/api/v2/' + path + '?api_key=' + encodeURIComponent(env.STREAM_API_KEY), { method, headers: { authorization: tok, 'stream-auth-type': 'jwt', 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
    return r.ok ? await r.json().catch(() => ({})) : null;
  } catch (e) { return null; }
}
export async function dyCall(env, method, path, body) {             // Daily (REST من الخادم بس)؛ null لو فشل، و{ status } لو الرد ٤xx
  if (!dyOn(env)) return null;
  try {
    const r = await fetch('https://api.daily.co/v1/' + path, { method, headers: { authorization: 'Bearer ' + env.DAILY_API_KEY, 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
    return r.ok ? await r.json().catch(() => ({})) : (r.status < 500 ? { status: r.status } : null);
  } catch (e) { return null; }
}
const ST_CT = { name: ST_TYPE, grants: { user: ['join-call', 'read-call', 'send-audio'], guest: ['join-call', 'read-call'], anonymous: [] },
  settings: { audio: { mic_default_on: false, default_device: 'speaker', access_request_enabled: false, noise_cancellation: { mode: 'disabled' } }, video: { enabled: false, camera_default_on: false, access_request_enabled: false, target_resolution: { width: 640, height: 480 } },
    screensharing: { enabled: false, access_request_enabled: false }, recording: { mode: 'disabled' }, transcription: { mode: 'disabled' }, broadcasting: { enabled: false }, backstage: { enabled: false } } };
let stReady = 0;
async function stSetup(env) {                                       // نوع مكالمة صوت بس (من غير تسجيل ولا فيديو ولا بث) + مستخدم النظام، مرة لكل نسخة
  if (stReady > now() - 36e5) return true;
  const ct = await stCall(env, 'GET', 'video/calltypes/' + ST_TYPE); if (!ct && !(await stCall(env, 'POST', 'video/calltypes', ST_CT))) return false;
  if (!(await stCall(env, 'POST', 'users', { users: { [ST_SYS]: { id: ST_SYS, name: 'Zenha NC', role: 'admin' } } }))) return false;
  stReady = now(); return true;
}
let hc = null;
export async function ncHealth(env) {                               // فحص المفاتيح (نعم/لا بس، من غير أي سر)، ومحفوظ ٥ دقايق
  if (hc && hc.t > now() - 3e5) return hc.v;
  const [lk, st, dy, tu] = await Promise.all([lkOn(env) ? lkCall(env, 'ListRooms', {}) : null, stOn(env) ? stCall(env, 'GET', 'app') : null, dyOn(env) ? dyCall(env, 'GET', '') : null, env.CF_TURN_KEY_ID && env.CF_TURN_TOKEN ? iceFor(env, true) : null]);
  const v = { ok: true, lk: lkOn(env) ? !!lk : null, st: stOn(env) ? !!st : null, dy: dyOn(env) ? !!(dy && !dy.status) : null, turn: tu ? tu.turn : null, order: PROV.filter((k) => provOn(env, k)), t: now() };
  hc = { t: now(), v }; return v;
}
export async function iceFor(env, useTurn) {                        // خوادم ICE للمتصفح: يدوية، أو بيانات TURN قصيرة العمر من Cloudflare، أو STUN فقط
  if (env.NC_ICE_JSON) { try { const a = JSON.parse(env.NC_ICE_JSON); if (Array.isArray(a) && a.length) return { ice: a, turn: true }; } catch (e) { /* */ } }
  if (useTurn && env.CF_TURN_KEY_ID && env.CF_TURN_TOKEN) {
    try {
      const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + encodeURIComponent(env.CF_TURN_KEY_ID) + '/credentials/generate-ice-servers', { method: 'POST', headers: { authorization: 'Bearer ' + env.CF_TURN_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ ttl: 14400 }) });
      if (r.ok) { const j = await r.json(); const a = Array.isArray(j.iceServers) ? j.iceServers : j.iceServers ? [j.iceServers] : []; if (a.length) return { ice: a, turn: true }; }
    } catch (e) { /* يرجع لـ STUN */ }
  }
  return { ice: STUN, turn: false };
}
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export function normRoom(o) {                                        // بيانات الغرفة من نموذج الإنشاء ← نسخة منقّاة (أو null بسبب)
  o = o && typeof o === 'object' ? o : {}; const p = o.perms && typeof o.perms === 'object' ? o.perms : {};
  const r = { title: clean(o.title, 80), topic: clean(o.topic, 300), type: TYPES.includes(o.type) ? o.type : 'open', aud: AUD.includes(o.aud) ? o.aud : 'all',
    priv: PRIV.includes(o.priv) ? o.priv : 'public', comm: COMM.includes(o.comm) ? o.comm : 'general', starts: +o.starts > 0 ? Math.round(+o.starts) : 0, dur: Math.min(240, Math.max(15, Math.round(+o.dur || 60))),
    book: clean(o.book, 120), perms: { speak: PERM.includes(p.speak) ? p.speak : 'all', draw: PERM.includes(p.draw) ? p.draw : 'all', note: PERM.includes(p.note) ? p.note : 'all', ai: p.ai === false ? false : true, hold: p.hold === false ? false : true } };
  if (r.title.length < 3) return { err: 'اكتب عنوان الغرفة (٣ حروف على الأقل)' };
  if (r.starts && r.starts < now() - 3600e3) return { err: 'موعد الجلسة فات' };
  return { r };
}
const pub = (m, n, spk) => ({ id: m.id, title: m.title, topic: m.topic, type: m.type, aud: m.aud, priv: m.priv, comm: m.comm, starts: m.starts, dur: m.dur, book: m.book, hasBook: !!m.hasBook, host: m.hostName, hostColor: m.hostColor, created: m.created, n: n || 0, spk: spk || [], live: (n || 0) > 0, ended: !!m.ended });

export class NcLobby {
  constructor(state, env) { this.s = state; this.env = env; this.sql = state.storage.sql; this.sql.exec('CREATE TABLE IF NOT EXISTS use (k TEXT PRIMARY KEY, n REAL DEFAULT 0)'); this.sql.exec('CREATE TABLE IF NOT EXISTS alloc (id TEXT PRIMARY KEY, via TEXT, need REAL, t INTEGER)'); this.sql.exec('CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, j TEXT NOT NULL, host TEXT NOT NULL, priv TEXT, n INTEGER DEFAULT 0, spk TEXT DEFAULT \'[]\', seen INTEGER DEFAULT 0, created INTEGER)'); }
  async fetch(req) {
    const u = new URL(req.url), em = req.headers.get('x-nc-email') || '';
    if (u.pathname === '/list') {
      const rows = this.sql.exec('SELECT j, host, n, spk, priv FROM rooms ORDER BY created DESC LIMIT 200').toArray(), out = [];
      for (const r of rows) { const m = JSON.parse(r.j); if (m.ended && now() - m.ended > 864e5) continue; if (r.priv === 'invite' && r.host !== em) continue; const p = pub(m, r.n, JSON.parse(r.spk || '[]')); p.mine = r.host === em; out.push(p); }
      return J({ ok: true, rooms: out, t: now() });
    }
    if (u.pathname === '/put' && req.method === 'POST') { const m = await req.json(); this.sql.exec('INSERT INTO rooms (id, j, host, priv, created) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET j = excluded.j, priv = excluded.priv', m.id, JSON.stringify(m), m.host, m.priv, m.created); return J({ ok: true }); }
    if (u.pathname === '/live' && req.method === 'POST') { const x = await req.json(); this.sql.exec('UPDATE rooms SET n = ?, spk = ?, seen = ? WHERE id = ?', x.n | 0, JSON.stringify(Array.isArray(x.spk) ? x.spk.slice(0, 6) : x.spk && typeof x.spk === 'object' ? x.spk : []), now(), x.id); if (!(x.n | 0)) this.sql.exec('DELETE FROM alloc WHERE id = ?', x.id); else this.sql.exec('UPDATE alloc SET t = ? WHERE id = ?', now(), x.id); return J({ ok: true }); }
    if (u.pathname === '/use') { const m = month(), g = (k) => { const r = this.sql.exec('SELECT n FROM use WHERE k = ?', k + ':' + m).toArray()[0]; return r ? r.n : 0; }; return J({ ok: true, month: m, lk: g('lk'), st: g('st'), dy: g('dy'), turn: g('turn') }); }
    if (u.pathname === '/use/add' && req.method === 'POST') { const x = await req.json(); if (!PROV.concat('turn').includes(x.k) || !(+x.n > 0)) return J({ ok: false }, 400); this.sql.exec('INSERT INTO use (k, n) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET n = use.n + excluded.n', x.k + ':' + month(), +x.n); return J({ ok: true }); }
    if (u.pathname === '/pick' && req.method === 'POST') return J(this.pick(await req.json()));
    if (u.pathname === '/unalloc' && req.method === 'POST') { const x = await req.json(); this.sql.exec('DELETE FROM alloc WHERE id = ?', String(x.id || '')); return J({ ok: true }); }
    if (u.pathname === '/del' && req.method === 'POST') { const x = await req.json(); this.sql.exec('DELETE FROM rooms WHERE id = ?', x.id); return J({ ok: true }); }
    return J({ ok: false }, 404);
  }
  pick(x) {                                                           // 2.65: اختيار موفّر الطاولة (كل الطاولات بتعدّي هنا، فمافيش سباق على الرصيد)
    const env = this.env, m = month(), id = String(x.id || ''), need = Math.max(1, +x.need || 1);
    const used = (k) => { const r = this.sql.exec('SELECT n FROM use WHERE k = ?', k + ':' + m).toArray()[0]; return r ? r.n : 0; };
    this.sql.exec('DELETE FROM alloc WHERE t < ?', now() - 6 * 3600e3);
    const grp = {}; for (const r of this.sql.exec('SELECT via, need FROM alloc WHERE id != ?', id).toArray()) grp[r.via] = (grp[r.via] || 0) + r.need;   // الطاولات الشغالة لكل موفّر = المجموعة اللي ممكن تتنقل مع بعض
    const bad = new Set(x.bad || []), ok = new Set(x.ok || []);
    const cand = PROV.filter((k) => provOn(env, k) && !bad.has(k) && provCap(env, k) > 0), ord = cand.filter((k) => ok.has(k)).concat(cand.filter((k) => !ok.has(k)));
    const left = (k) => provCap(env, k) - used(k) - (grp[k] || 0), reserve = (c) => Math.max(0, ...PROV.filter((k) => k !== c).map((k) => grp[k] || 0));
    const via = ord.find((k) => left(k) - need >= reserve(k)) || ord.find((k) => left(k) >= need) || ord.find((k) => left(k) >= Math.min(need, 120)) || 'mesh';
    if (via === 'mesh') this.sql.exec('DELETE FROM alloc WHERE id = ?', id); else this.sql.exec('INSERT INTO alloc (id, via, need, t) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET via = excluded.via, need = excluded.need, t = excluded.t', id, via, need, now());
    return { ok: true, via, need, left: via === 'mesh' ? 0 : Math.round(left(via) - need), reserve: via === 'mesh' ? 0 : reserve(via) };
  }
}

const VTAGS = ['imp', 'q', 'lost', 'note'];
// 2.71 الفيديو المؤقت: الصيغة من أول بايتات الملف (مش من اسمه)، ومن غير أي تحويل
const VMIME = { mp4: 'video/mp4', mov: 'video/quicktime', m4a: 'audio/mp4', webm: 'video/webm', mp3: 'audio/mpeg' };
function vsniff(b) {
  if (b.length >= 12 && b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) { const br = String.fromCharCode(b[8], b[9], b[10], b[11]); return br === 'qt  ' ? 'mov' : /^M4[AB]/.test(br) ? 'm4a' : 'mp4'; }
  if (b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF && b[3] === 0xA3) return 'webm';
  if ((b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0)) return 'mp3';
  return '';
}
const vref = (r) => { const o = { p: r.p | 0, q: clean(r.q, 200) }; const t = +r.vt; if (isFinite(t) && t >= 0 && t < 86400) o.vt = Math.round(t * 10) / 10; return o; };
const pollPub = (p) => { const c = p.opts.map(() => 0); Object.values(p.votes || {}).forEach((i) => { if (c[i] !== undefined) c[i]++; }); return { id: p.id, q: p.q, opts: p.opts, c, n: Object.keys(p.votes || {}).length, open: p.open, vt: p.vt, ts: p.ts, by: p.by }; };
export class NcRoom {
  constructor(state, env) {
    this.s = state; this.env = env; this.sql = state.storage.sql;
    for (const q of ['CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)', 'CREATE TABLE IF NOT EXISTS el (id TEXT PRIMARY KEY, v TEXT, seq INTEGER)', 'CREATE TABLE IF NOT EXISTS hl (id TEXT PRIMARY KEY, v TEXT, seq INTEGER)',
      'CREATE TABLE IF NOT EXISTS chat (id TEXT PRIMARY KEY, v TEXT, seq INTEGER)', 'CREATE TABLE IF NOT EXISTS seslog (seq INTEGER PRIMARY KEY, v TEXT)', 'CREATE TABLE IF NOT EXISTS note (id TEXT PRIMARY KEY, v TEXT, seq INTEGER)', 'CREATE TABLE IF NOT EXISTS book (i INTEGER PRIMARY KEY, d BLOB)', 'CREATE TABLE IF NOT EXISTS bookup (i INTEGER PRIMARY KEY, d BLOB)']) this.sql.exec(q);
  }
  kv(k, v) { if (v === undefined) { const r = this.sql.exec('SELECT v FROM kv WHERE k = ?', k).toArray()[0]; return r ? JSON.parse(r.v) : null; } this.sql.exec('INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, JSON.stringify(v)); return v; }
  seq() { const n = (this.kv('seq') || 0) + 1; this.kv('seq', n); return n; }
  peers(ex) { return this.s.getWebSockets().filter((w) => w !== ex).map((w) => { try { return w.deserializeAttachment(); } catch (e) { return null; } }).filter(Boolean); }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch (e) { /* مقطوع */ } }
  cast(o, except) { const s = JSON.stringify(o); for (const w of this.s.getWebSockets()) { if (w === except) continue; try { w.send(s); } catch (e) { /* مقطوع */ } } }
  async lobby(path, body) { try { const st = this.env.NC_LOBBY.get(this.env.NC_LOBBY.idFromName('lobby')); await st.fetch('https://nc' + path, { method: 'POST', body: JSON.stringify(body) }); } catch (e) { /* الدليل ثانوي */ } }
  async usage() { try { const st = this.env.NC_LOBBY.get(this.env.NC_LOBBY.idFromName('lobby')); return await (await st.fetch('https://nc/use')).json(); } catch (e) { return { lk: 0, turn: 0 }; } }
  lkRoom() { const m = this.kv('meta'); return 'nc-' + (m ? m.id : 'x'); }
  need() {                                                            // دقائق القعدة المتوقعة = الحاضرين المتوقعين × الوقت الباقي × ١٫٢
    const m = this.kv('meta') || {}, people = Math.min(NC.maxPeers, Math.max(num(this.env.NC_EST_PEOPLE, 6), new Set(this.peers().map((p) => p.em)).size + 1));
    let mins = m.dur || 60; if (m.starts && now() > m.starts) mins = Math.max(30, mins - (now() - m.starts) / 60000); return Math.round(people * mins * 1.2);
  }
  async pickVia(bad, ok) {
    const m = this.kv('meta'); try { const st = this.env.NC_LOBBY.get(this.env.NC_LOBBY.idFromName('lobby')); const j = await (await st.fetch('https://nc/pick', { method: 'POST', body: JSON.stringify({ id: m.id, need: this.need(), bad, ok }) })).json(); return j.via || 'mesh'; } catch (e) { return 'mesh'; }
  }
  async avFor(via, a) {                                               // بيانات دخول الصوت للحاضر ده حسب موفّر الطاولة؛ null لو الموفّر رفض
    const sp = this.can(a, 'speak'), room = this.lkRoom(), use = await this.usage(), left = Math.max(0, provCap(this.env, via) - (use[via] || 0));
    if (via === 'lk' && lkOn(this.env)) {
      const token = await lkJwt(this.env, { sub: a.id, name: a.name, video: { room, roomJoin: true, canSubscribe: true, canPublish: sp, canPublishData: false, canPublishSources: sp ? ['microphone'] : [], canUpdateOwnMetadata: false } }, 6 * 3600);
      return { ok: true, via: 'lk', url: this.env.LIVEKIT_URL, token, left };
    }
    if (via === 'st' && stOn(this.env)) {
      if (!(await stSetup(this.env))) return null;
      if (!this.kv('stc')) { if (!(await stCall(this.env, 'POST', 'video/call/' + ST_TYPE + '/' + room, { data: { created_by_id: ST_SYS } }))) return null; this.kv('stc', 1); }
      if (!(await stCall(this.env, 'POST', 'users', { users: { [a.id]: { id: a.id, name: a.name, role: 'user' } } }))) return null;
      await stCall(this.env, 'POST', 'video/call/' + ST_TYPE + '/' + room + '/user_permissions', sp ? { user_id: a.id, grant_permissions: ['send-audio'] } : { user_id: a.id, revoke_permissions: ['send-audio'] });
      const token = await hsJwt(this.env.STREAM_API_SECRET, { user_id: a.id, iat: sec() - 5, exp: sec() + 6 * 3600 });
      return { ok: true, via: 'st', key: this.env.STREAM_API_KEY, token, type: ST_TYPE, call: room, user: { id: a.id, name: a.name }, left };
    }
    if (via === 'dy' && dyOn(this.env)) {
      let url = this.kv('dyurl');
      if (!url) {
        let r = await dyCall(this.env, 'POST', 'rooms', { name: room, privacy: 'private', properties: { exp: sec() + 24 * 3600, start_video_off: true, start_audio_off: true, enable_screenshare: false, enable_chat: false, eject_at_room_exp: true } });
        if (r && r.status) r = await dyCall(this.env, 'GET', 'rooms/' + room); if (!r || r.status || !r.url) return null; url = r.url; this.kv('dyurl', url);
      }
      const t = await dyCall(this.env, 'POST', 'meeting-tokens', { properties: { room_name: room, user_id: a.id, user_name: a.name, exp: sec() + 6 * 3600, start_video_off: true, start_audio_off: true, permissions: { canSend: sp ? ['audio'] : false, hasPresence: true } } });
      if (!t || !t.token) return null; return { ok: true, via: 'dy', url, token: t.token, left };
    }
    return null;
  }
  async provPerm(p) {                                                 // إذن الكلام عند موفّر الطاولة (المضيف بيدي أو بيسحب)
    const via = this.kv('via'), sp = this.can(p, 'speak'), room = this.lkRoom();
    if (via === 'lk') return this.lkPerm(p);
    if (via === 'st') { await stCall(this.env, 'POST', 'video/call/' + ST_TYPE + '/' + room + '/user_permissions', sp ? { user_id: p.id, grant_permissions: ['send-audio'] } : { user_id: p.id, revoke_permissions: ['send-audio'] }); if (!sp) await stCall(this.env, 'POST', 'video/call/' + ST_TYPE + '/' + room + '/mute_users', { user_ids: [p.id], audio: true, muted_by_id: ST_SYS }); }
    if (via === 'dy' && p.dsid) await dyCall(this.env, 'POST', 'rooms/' + room + '/update-permissions', { data: { [p.dsid]: { canSend: sp ? ['audio'] : false } } });
  }
  async provDrop(a) {                                                 // الحاضر خرج: نشيله من موفّر الصوت
    const room = this.lkRoom();
    if (a.av === 'lk') await lkCall(this.env, 'RemoveParticipant', { room, identity: a.id });
    if (a.av === 'st') await stCall(this.env, 'POST', 'video/call/' + ST_TYPE + '/' + room + '/kick', { user_id: a.id, kicked_by_id: ST_SYS });
    if (a.av === 'dy' && a.dsid) await dyCall(this.env, 'POST', 'rooms/' + room + '/eject', { ids: [a.dsid] });
  }
  async provEnd(via) {                                                // الطاولة خلصت أو اتنقلت: نقفلها عند الموفّر
    const room = this.lkRoom();
    if (via === 'lk') await lkCall(this.env, 'DeleteRoom', { room });
    if (via === 'st' && this.kv('stc')) { await stCall(this.env, 'POST', 'video/call/' + ST_TYPE + '/' + room + '/mark_ended', {}); this.kv('stc', 0); }
    if (via === 'dy' && this.kv('dyurl')) { await dyCall(this.env, 'DELETE', 'rooms/' + room); this.kv('dyurl', ''); }
  }
  async lkPerm(p) { if (this.kv('via') !== 'lk') return; const sp = this.can(p, 'speak'); await lkCall(this.env, 'UpdateParticipant', { room: this.lkRoom(), identity: p.id, permission: { canSubscribe: true, canPublish: sp, canPublishData: false, canPublishSources: sp ? ['MICROPHONE'] : [] } }); }
  async alarm() {                                                     // عدّاد دقائق LiveKit: كل دقيقة يُضاف عدد المتصلين بالصوت فعلاً
    const P = this.peers(); let any = 0;
    for (const k of PROV) { const n = P.filter((p) => p.av === k).length; if (n) { any = 1; await this.lobby('/use/add', { k, n }); } }
    let next = any ? now() + 60000 : 0; const vd = this.kv('vdel') || 0;      // 2.71: نفس المنبّه بيمسح الفيديو المؤقت بعد ربع ساعة من خروج آخر واحد
    if (vd) { if (P.length) this.kv('vdel', 0); else if (now() >= vd) { await this.vidDrop(1); this.kv('vdel', 0); } else next = next ? Math.min(next, vd) : vd; }
    if (next) await this.s.storage.setAlarm(next);
  }
  async report(ex) { const P = this.peers(ex), m = this.kv('meta'); if (!m) return; const seen = new Set(), ppl = P.filter((p) => !seen.has(p.em) && seen.add(p.em)).slice(0, 6).map((p) => ({ n: clean(String(p.name || '').replace(/^\s*(د|dr)\.?\s+/i, '').split(/\s+/)[0], 20), c: p.color, m: p.mic ? 1 : 0 }));
    await this.lobby('/live', { id: m.id, n: seen.size, spk: { s: P.filter((p) => p.mic).map((p) => p.name).slice(0, 6), p: ppl, g: (this.kv('state') || {}).page | 0 } }); }      // 2.69 أفاتارات الحاضرين بألوانهم والصفحة لكارت اللوبي
  rows(t) { return this.sql.exec('SELECT v FROM ' + t + ' ORDER BY seq').toArray().map((r) => { const o = JSON.parse(r.v); delete o.em; return o; }); }      // البريد لا يغادر الخادم أبداً
  isHost(a) { const m = this.kv('meta'); return !!(m && (a.em === m.host || (this.kv('cohosts') || []).includes(a.em))); }
  can(a, what) { const m = this.kv('meta'); if (!m) return false; if (this.isHost(a)) return true; if (what === 'speak' && (this.kv('grants') || []).includes(a.em)) return true; return m.perms[what] === 'all'; }
  async fetch(req) {
    const u = new URL(req.url), em = req.headers.get('x-nc-email') || '', name = req.headers.get('x-nc-name') || em.split('@')[0];
    if (u.pathname === '/init' && req.method === 'POST') { if (this.kv('meta')) return J({ ok: false, error: 'exists' }, 409); const m = await req.json(); this.kv('meta', m); this.kv('state', { mode: m.type === 'book' ? 'book' : 'board', page: 1, presenter: '', follow: 0, vp: null }); return J({ ok: true }); }
    const m = this.kv('meta'); if (!m) return J({ ok: false, code: 'gone', error: 'الغرفة غير موجودة' }, 404);
    if (u.pathname === '/ginfo') { const g = u.searchParams.get('g') || ''; if (!m.gk || g !== m.gk) return J({ ok: false, code: 'glink', error: 'رابط الضيوف ده اتقفل أو مش صحيح. اطلب رابط جديد من الأخصائي.' }, 403); if (m.ended) return J({ ok: false, code: 'ended', error: 'الجلسة دي خلصت' }, 410); return J({ ok: true, room: Object.assign(pub(m, this.peers().length), { perms: m.perms }) }); }
    const gh = req.headers.get('x-nc-guest'); if (gh !== null && (!m.gk || gh !== m.gk)) return J({ ok: false, code: 'glink', error: 'المضيف قفل رابط الضيوف' }, 403);
    const key = u.searchParams.get('k') || '', okKey = m.priv !== 'invite' || em === m.host || key === m.key || (!!m.gk && key === m.gk) || gh !== null || (this.kv('members') || []).includes(em);
    if (!okKey) return J({ ok: false, code: 'invite', error: 'الغرفة خاصة: افتحها من رابط الدعوة' }, 403);
    if (u.pathname === '/info') return J({ ok: true, room: Object.assign(pub(m, this.peers().length), { host: m.hostName, isHost: em === m.host, key: em === m.host ? m.key : undefined, gk: em === m.host ? m.gk || '' : undefined, perms: m.perms }), guest: gh !== null });
    if (u.pathname === '/glink' && req.method === 'POST') {          // المضيف يفتح رابط الضيوف أو يقفله (القفل يخرج الضيوف الموجودين)
      if (em !== m.host) return J({ ok: false, code: 'host', error: 'المضيف بس يتحكم في رابط الضيوف' }, 403); let x = {}; try { x = await req.json(); } catch (e) { x = {}; }
      if (x.on) { if (!m.gk || x.renew) m.gk = 'g' + rid(15); } else { m.gk = ''; for (const w of this.s.getWebSockets()) { const p = w.deserializeAttachment(); if (p && p.guest) { this.send(w, { t: 'err', code: 'glink', error: 'المضيف قفل رابط الضيوف' }); try { w.close(4003, 'glink'); } catch (e) { /* */ } } } }
      this.kv('meta', m); return J({ ok: true, gk: m.gk });
    }
    if (u.pathname === '/book' && req.method === 'GET') {          // 2.64: بالأجزاء (Range) ومتدفق، فالذاكرة ثابتة مهما كبر الكتاب وعدد الحاضرين
      const C = NC.chunk, len = m.bookSize || 0, nRows = this.sql.exec('SELECT COUNT(*) AS n FROM book').toArray()[0].n;
      if (!nRows || !len) return J({ ok: false, code: 'nobook', error: 'لا يوجد كتاب مرفوع' }, 404);
      const tag = '"b' + (m.bookAt || 0) + '-' + len + '"', base = { 'content-type': 'application/pdf', 'accept-ranges': 'bytes', etag: tag, 'cache-control': 'private, max-age=3600, no-transform' };
      let a = 0, b = len - 1, part = false; const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || ''), ir = req.headers.get('if-range');
      if (rg && (!ir || ir === tag)) {
        if (rg[1] === '' && rg[2] !== '') { a = Math.max(0, len - +rg[2]); } else if (rg[1] !== '') { a = +rg[1]; if (rg[2] !== '') b = Math.min(len - 1, +rg[2]); }
        if (a >= len || a > b) return new Response(null, { status: 416, headers: Object.assign({}, base, { 'content-range': 'bytes */' + len }) });
        part = true;
      }
      const sql = this.sql, r0 = Math.floor(a / C), r1 = Math.floor(b / C), fl = new FixedLengthStream(b - a + 1), w = fl.writable.getWriter();   // طول ثابت علشان Content-Length يوصل (PDF.js محتاجه للأجزاء)
      (async () => { try { for (let r = r0; r <= r1; r++) {
        const row = sql.exec('SELECT d FROM book WHERE i = ?', r).toArray()[0]; if (!row) throw new Error('chunk');
        let d = new Uint8Array(row.d); const s0 = r === r0 ? a - r0 * C : 0, s1 = r === r1 ? b - r1 * C + 1 : d.length; if (s0 || s1 !== d.length) d = d.slice(s0, s1); await w.write(d);
      } await w.close(); } catch (e) { try { await w.abort(e); } catch (e2) { /* */ } } })();
      return new Response(fl.readable, { status: part ? 206 : 200, headers: Object.assign({}, base, part ? { 'content-range': 'bytes ' + a + '-' + b + '/' + len } : {}) });
    }
    if (u.pathname === '/book' && req.method === 'PUT') {          // 2.64: رفع على أجزاء ٨ ميجا (part/parts/up) ويتبدّل الكتاب بس بعد آخر جزء
      if (em !== m.host) return J({ ok: false, code: 'host', error: 'المضيف وحده يرفع الكتاب' }, 403);
      const MB = 'الحد ' + Math.round(NC.maxBook / 1048576) + ' ميجابايت', parts = +(u.searchParams.get('parts') || 1), part = +(u.searchParams.get('part') || 0), up = String(u.searchParams.get('up') || 'one').slice(0, 40);
      if (!(parts >= 1 && parts <= Math.ceil(NC.maxBook / NC.part) && part >= 0 && part < parts)) return J({ ok: false, code: 'size', error: MB }, 413);
      const buf = new Uint8Array(await req.arrayBuffer()); if (!buf.length || buf.length > (parts > 1 ? NC.part : NC.maxBook)) return J({ ok: false, code: 'size', error: parts > 1 ? 'جزء أكبر من المسموح' : MB }, 413);
      if (part === 0) {
        if (!(buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46)) return J({ ok: false, code: 'pdf', error: 'الملف ليس PDF' }, 400);
        this.sql.exec('DELETE FROM bookup'); this.kv('up', { id: up, next: 0, size: 0, parts });
      }
      const st = this.kv('up'); if (!st || st.id !== up || st.parts !== parts) return J({ ok: false, code: 'up', error: 'الرفع اتقطع، ابدأ من الأول' }, 409);
      if (part !== st.next) { if (part < st.next) return J({ ok: true, part, dup: true }); return J({ ok: false, code: 'up', error: 'جزء ناقص، ابدأ من الأول' }, 409); }
      if (st.size + buf.length > NC.maxBook) { this.sql.exec('DELETE FROM bookup'); this.kv('up', null); return J({ ok: false, code: 'size', error: MB }, 413); }
      if (st.size % NC.chunk) return J({ ok: false, code: 'up', error: 'حجم جزء غير صحيح' }, 400);
      for (let i = 0, k = st.size / NC.chunk; i < buf.length; i += NC.chunk, k++) this.sql.exec('INSERT INTO bookup (i, d) VALUES (?, ?)', k, buf.slice(i, i + NC.chunk).buffer);
      st.next++; st.size += buf.length; this.kv('up', st);
      if (st.next < parts) return J({ ok: true, part, next: st.next });
      this.s.storage.transactionSync(() => { this.sql.exec('DELETE FROM book'); this.sql.exec('INSERT INTO book (i, d) SELECT i, d FROM bookup'); this.sql.exec('DELETE FROM bookup'); this.sql.exec('DELETE FROM hl'); });
      this.kv('up', null); const size = st.size;
      const name2 = clean(u.searchParams.get('name') || m.book || 'الكتاب', 120); Object.assign(m, { hasBook: 1, book: name2, bookSize: size, bookAt: now() }); this.kv('meta', m); await this.lobby('/put', m);
      this.cast({ t: 'book', name: name2, at: m.bookAt, size }); return J({ ok: true, size });
    }
    if (u.pathname === '/vup' && (req.method === 'PUT' || req.method === 'DELETE')) return this.vup(req, u, em, m);
    if (u.pathname === '/vidkey') {                                   // 2.71: الـWorker بيسأل الغرفة «الملف ده مسموح لده؟» وبعدين يقرا البايتات من R2 بنفسه
      const f = this.kv('vfile'); if (m.ended || !f || f.id !== u.searchParams.get('f')) return J({ ok: false, code: 'novid', error: 'الفيديو ده اتمسح' }, 404);
      return J({ ok: true, key: f.key, size: f.size, type: f.type });
    }
    if (u.pathname === '/av' && req.method === 'GET') {               // 2.65: طريقة الصوت للطاولة (واحدة للكل) من المصفوفة، أو مباشر بـ TURN
      const pid = u.searchParams.get('pid') || '', ws = this.s.getWebSockets().find((w) => { const p = w.deserializeAttachment(); return p && p.id === pid && p.em === em; }); if (!ws) return J({ ok: false, code: 'pid', error: 'ادخل الغرفة الأول' }, 403);
      const a = ws.deserializeAttachment(), others = this.peers(ws).length, L = (q) => String(u.searchParams.get(q) || '').split(',').filter((k) => PROV.includes(k));
      const bad = L('bad'), ok = L('ok'); let via = this.kv('via');
      if (!via || !others || (via !== 'mesh' && !provOn(this.env, via))) { via = await this.pickVia(bad.concat(this.kv('rbad') || []), ok); this.kv('via', via); }
      for (let i = 0; i < 3 && via !== 'mesh'; i++) {
        const out = await this.avFor(via, a); if (out) return J(out);
        const rb = (this.kv('rbad') || []).concat(via); this.kv('rbad', rb); const nv = await this.pickVia(bad.concat(rb), ok);      // الموفّر رفض من الخادم: الطاولة تتنقل للي بعده
        if (others) this.cast({ t: 'avmove', via: nv }, ws); via = nv; this.kv('via', via);
      }
      const use = await this.usage(), ic = await iceFor(this.env, use.turn < turnCap(this.env)); return J({ ok: true, via: 'mesh', ice: ic.ice, turn: ic.turn });
    }
    if (u.pathname === '/avfail' && req.method === 'POST') {          // 2.65: الحاضر ماقدرش يوصل لموفّر الطاولة من شبكته
      const pid = u.searchParams.get('pid') || '', ws = this.s.getWebSockets().find((w) => { const p = w.deserializeAttachment(); return p && p.id === pid && p.em === em; }); if (!ws) return J({ ok: false, code: 'pid' }, 403);
      const a = ws.deserializeAttachment(), via = this.kv('via'), fv = String(u.searchParams.get('via') || ''); a.avbad = fv; ws.serializeAttachment(a);
      if (!via || via === 'mesh' || fv !== via) return J({ ok: true, via: via || '' });
      const P = this.peers(), on = P.filter((p) => p.av === via).length, failed = P.filter((p) => p.avbad === via).length;
      if (on && failed < on) return J({ ok: true, via, solo: true });                 // الباقيين شغالين عليه: مانقلبش الطاولة على الكل بسبب شبكة واحد
      if (now() - (this.kv('avmoved') || 0) < 20000) return J({ ok: true, via });
      const rb = (this.kv('rbad') || []).concat(via); this.kv('rbad', rb); this.kv('avmoved', now());
      await this.provEnd(via); const nv = await this.pickVia(rb.concat(fv), []); this.kv('via', nv);
      for (const p of P) p.avbad = ''; for (const w of this.s.getWebSockets()) { try { const x = w.deserializeAttachment(); if (x) { x.avbad = ''; w.serializeAttachment(x); } } catch (e) { /* */ } }
      this.cast({ t: 'avmove', via: nv }); return J({ ok: true, via: nv, moved: true });
    }
    if (u.pathname === '/end' && req.method === 'POST') { if (em !== m.host) return J({ ok: false }, 403); await this.vidDrop(); this.vtrReset(1); await this.provEnd(this.kv('via')); await this.lobby('/unalloc', { id: m.id }); m.ended = now(); this.kv('meta', m); await this.lobby('/put', m); this.cast({ t: 'ended' }); for (const w of this.s.getWebSockets()) try { w.close(4000, 'ended'); } catch (e) { /* */ } return J({ ok: true }); }
    if (u.pathname === '/ws') {
      if (req.headers.get('upgrade') !== 'websocket') return J({ ok: false, error: 'websocket' }, 426);
      if (m.ended) return J({ ok: false, code: 'ended', error: 'الجلسة انتهت' }, 410);
      const P = this.peers(); if (P.length >= NC.maxPeers) return J({ ok: false, code: 'full', error: 'الغرفة ممتلئة' }, 429);
      if (m.priv === 'invite' && em !== m.host && gh === null) { const mem = this.kv('members') || []; if (!mem.includes(em)) { mem.push(em); this.kv('members', mem); } }
      const used = new Set(P.map((p) => p.color)), cmap = this.kv('colors') || {}, isH = em === m.host || (this.kv('cohosts') || []).includes(em), mine = cmap[em];
      const col = isH && em === m.host ? COLORS[0] : mine && COLORS.includes(mine) && mine !== COLORS[0] && !used.has(mine) ? mine : (COLORS.slice(1).find((c) => !used.has(c) && !Object.values(cmap).includes(c)) || COLORS.slice(1).find((c) => !used.has(c)) || COLORS[1 + P.length % (COLORS.length - 1)]);
      if (em && cmap[em] !== col) { cmap[em] = col; this.kv('colors', cmap); }
      const a = { id: rid(8), em, guest: gh !== null, name: clean(name, 40) || 'ضيف', color: col, mic: false, hand: false, at: now(), mode: '', page: 0 };
      const [c, s] = Object.values(new WebSocketPair()); this.s.acceptWebSocket(s); s.serializeAttachment(a); if (this.kv('vdel')) this.kv('vdel', 0);      // 2.71: حد رجع قبل ربع الساعة، فالفيديو المؤقت يفضل
      const st = this.kv('state'), me = Object.assign({}, a, { host: this.isHost(a), canSpeak: this.can(a, 'speak'), canDraw: this.can(a, 'draw'), canNote: this.can(a, 'note') });
      this.send(s, { t: 'init', me, room: Object.assign(pub(m, P.length + 1), { isHost: em === m.host, key: em === m.host ? m.key : undefined, gk: em === m.host ? m.gk || '' : undefined, perms: m.perms }), peers: P.map((p) => Object.assign({}, p, { em: undefined, host: this.isHost(p) })), state: st, ses: this.sesPub(a), sespc: (this.kv('ses') || {}).on ? this.sesPc() : null, els: this.rows('el'), hls: this.rows('hl'), chat: this.rows('chat').slice(-120), notes: this.rows('note'), seq: this.kv('seq') || 0, consent: this.kv('consent') || [], vid: this.kv('vid'), vtr: this.kv('vtr'), vlec: this.kv('vlec'), polls: (this.kv('polls') || []).map(pollPub), now: now() });
      this.cast({ t: 'join', peer: Object.assign({}, a, { em: undefined, host: this.isHost(a) }) }, s); this.sesJoin(a); await this.report();
      return new Response(null, { status: 101, webSocket: c });
    }
    return J({ ok: false }, 404);
  }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > (raw.startsWith('{"t":"ses"') ? SES.max : NC.msgMax)) return; let x; try { x = JSON.parse(raw); } catch (e) { return; }
    const a = ws.deserializeAttachment(); if (!a) return; const pid = a.id;
    switch (x.t) {
      case 'ping': return this.send(ws, { t: 'pong', ts: x.ts, now: now() });
      case 'cur': return this.cast({ t: 'cur', id: pid, c: x.c, x: +x.x || 0, y: +x.y || 0, p: x.p | 0, s: x.s ? 1 : 0 }, ws);        // مؤشر حي (لا يُحفظ)
      case 'sel': return this.cast({ t: 'sel', id: pid, ids: (Array.isArray(x.ids) ? x.ids : []).slice(0, 60).map(String) }, ws);
      case 'pres': {                                                     // حالة الحاضر: المايك واليد والوضع والصفحة والكلام
        if (x.mic && !this.can(a, 'speak')) x.mic = false;
        const mx = PROV.includes(this.kv('via')) ? NC.maxSpeakersLk : NC.maxSpeakers, speakers = this.peers().filter((p) => p.mic && p.id !== pid).length; if (x.mic && !a.mic && speakers >= mx) { this.send(ws, { t: 'err', code: 'speakers', error: 'وصلنا لأقصى عدد متحدثين (' + mx + '). ارفع إيدك وانتظر دورك.' }); x.mic = false; }
        Object.assign(a, { mic: !!x.mic, hand: !!x.hand, mode: clean(x.mode, 10), page: x.page | 0 }); ws.serializeAttachment(a);
        this.cast({ t: 'pres', id: pid, mic: a.mic, hand: a.hand, mode: a.mode, page: a.page }); if ('mic' in x) await this.report(); return;
      }
      case 'av': {                                                       // المتصفح اتصل بصوت LiveKit (للعدّاد) أو فصل
        a.av = PROV.includes(x.via) && x.on ? x.via : ''; if (a.av) a.avbad = ''; if (x.via === 'dy') a.dsid = clean(x.sid, 64); ws.serializeAttachment(a);
        if (a.av && !(await this.s.storage.getAlarm())) await this.s.storage.setAlarm(now() + 60000); return;
      }
      case 'avuse': {                                                    // بايتات وصلت المتصفح عبر TURN (من getStats) — لحد الاستهلاك الشهري
        const t = now(); if (t - (a.useT || 0) < 20000) return; a.useT = t; ws.serializeAttachment(a); const b = Math.max(0, Math.min(+x.b || 0, 3e8)); if (b > 0) await this.lobby('/use/add', { k: 'turn', n: Math.round(b * 1.1) }); return;
      }
      case 'talk': return this.cast({ t: 'talk', id: pid, v: Math.max(0, Math.min(1, +x.v || 0)) }, ws);   // مستوى الصوت للمؤثر البصري
      case 'sig': { const to = this.s.getWebSockets().find((w) => { const p = w.deserializeAttachment(); return p && p.id === x.to; }); if (to) this.send(to, { t: 'sig', from: pid, d: x.d }); return; }
      case 'react': return this.cast({ t: 'react', id: pid, e: clean(x.e, 4), x: +x.x || 0, y: +x.y || 0, c: clean(x.c, 8) });
      case 'chat': { const text = clean(x.text, 1000); if (!text) return; const c = { id: rid(10), by: pid, name: a.name, color: a.color, text, ts: now(), ref: x.ref && typeof x.ref === 'object' ? vref(x.ref) : null, ai: 0 };
        const sq = this.seq(); this.sql.exec('INSERT INTO chat (id, v, seq) VALUES (?, ?, ?)', c.id, JSON.stringify(c), sq); this.sql.exec('DELETE FROM chat WHERE seq <= ?', sq - NC.chatKeep); return this.cast({ t: 'chat', c, seq: sq }); }
      case 'el': {                                                       // عنصر سبورة: put/del، الخادم يرتّب ويبث
        if (!this.can(a, 'draw')) return this.send(ws, { t: 'err', code: 'draw', error: 'المضيف قصر الرسم عليه' });
        const ops = (Array.isArray(x.ops) ? x.ops : [x]).slice(0, 200), out = [];
        for (const o of ops) { const id = clean(o.id, 40); if (!id) continue; const sq = this.seq();
          if (o.op === 'del') { this.sql.exec('DELETE FROM el WHERE id = ?', id); out.push({ op: 'del', id, seq: sq }); continue; }
          const v = o.v && typeof o.v === 'object' ? o.v : null; if (!v) continue; v.id = id; v.by = a.name; v.byc = a.color; const s = JSON.stringify(v); if (s.length > (v.k === 'img' ? 80000 : 20000)) continue;
          const cnt = this.sql.exec('SELECT COUNT(*) AS n FROM el').toArray()[0].n; if (cnt >= NC.elMax) { this.send(ws, { t: 'err', code: 'elmax', error: 'السبورة امتلأت' }); break; }
          this.sql.exec('INSERT INTO el (id, v, seq) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET v = excluded.v, seq = excluded.seq', id, s, sq); out.push({ op: 'put', id, v, seq: sq }); }
        if (out.length) this.cast({ t: 'el', ops: out, from: pid }); return;
      }
      case 'hl': {                                                       // تظليل/تعليق/علامة مرتبط بموضع النص الحقيقي (صفحة + إزاحة الحروف)
        const id = clean(x.id, 40); if (!id) return; const sq = this.seq();
        if (x.op === 'del') { const old = this.sql.exec('SELECT v FROM hl WHERE id = ?', id).toArray()[0]; if (old && JSON.parse(old.v).by !== pid && JSON.parse(old.v).em !== a.em && !this.isHost(a)) return; this.sql.exec('DELETE FROM hl WHERE id = ?', id); return this.cast({ t: 'hl', op: 'del', id, seq: sq }); }
        if (!this.can(a, 'note')) return this.send(ws, { t: 'err', code: 'note', error: 'المضيف قصر التظليل عليه' });
        const v = x.v || {}, h = { id, k: ['hl', 'note', 'mark', 'vmark'].includes(v.k) ? v.k : 'hl', p: v.p | 0, s: v.s | 0, e: v.e | 0, q: clean(v.q, 600), txt: clean(v.txt, NC.txtMax), col: clean(v.col, 8) || '#F6D76B', by: pid, em: a.em, name: a.name, color: a.color, ts: now(), rep: Array.isArray(v.rep) ? v.rep.slice(-40).map((r) => ({ name: clean(r.name, 40), txt: clean(r.txt, 600), ts: +r.ts || now(), color: clean(r.color, 8) })) : [] };
        const prev = this.sql.exec('SELECT v FROM hl WHERE id = ?', id).toArray()[0];   // الرد على تعليق غيرك لا يغيّر صاحبه ولا نصه
        if (prev) { const o = JSON.parse(prev.v); const own = o.em === a.em || this.isHost(a); Object.assign(h, { by: o.by, em: o.em, name: o.name, color: o.color, ts: o.ts, k: own ? h.k : o.k, p: o.p, s: o.s, e: o.e, q: o.q }); if (!own) { h.txt = o.txt; h.col = o.col; } }
        else if (this.sql.exec('SELECT COUNT(*) AS n FROM hl').toArray()[0].n >= NC.hlMax) return this.send(ws, { t: 'err', code: 'hlmax', error: 'وصلنا لأقصى عدد تظليلات في الغرفة' });
        if (h.k === 'vmark') { h.vt = Math.max(0, Math.min(86400, Math.round((+v.vt || 0) * 10) / 10)); h.tag = VTAGS.includes(v.tag) ? v.tag : 'note'; if (prev) { const o = JSON.parse(prev.v); h.vt = o.vt; h.tag = o.em === a.em || this.isHost(a) ? h.tag : o.tag; } }
        if (h.e < h.s && h.k !== 'mark') return; this.sql.exec('INSERT INTO hl (id, v, seq) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET v = excluded.v, seq = excluded.seq', id, JSON.stringify(h), sq); this.cast({ t: 'hl', op: 'put', v: Object.assign({}, h, { em: undefined }), seq: sq });
        if (h.k === 'vmark' && h.tag === 'lost' && !prev) this.lost(a, h.vt); return;
      }
      case 'st': {                                                       // حالة العرض: المضيف أو المقدّم فقط
        const st = this.kv('state') || {}; if (!this.isHost(a) && st.presenter !== pid) return this.send(ws, { t: 'err', code: 'present', error: 'المضيف أو المقدّم بس يغيّر العرض للكل' });
        if (x.mode && ['book', 'board', 'content', 'video'].includes(x.mode)) st.mode = x.mode; if ('share' in x && this.isHost(a)) st.share = x.share ? 1 : 0; if (x.page) st.page = Math.max(1, x.page | 0);
        if ('follow' in x) st.follow = x.follow ? 1 : 0; if (x.vp && typeof x.vp === 'object') st.vp = { x: +x.vp.x || 0, y: +x.vp.y || 0, z: Math.max(0.05, Math.min(8, +x.vp.z || 1)) };
        if ('presenter' in x && this.isHost(a)) st.presenter = clean(x.presenter, 12); if (x.content && typeof x.content === 'object') st.content = { kind: clean(x.content.kind, 10), ref: clean(x.content.ref, 80), title: clean(x.content.title, 120) };
        const turned = x.page && (st.page | 0) !== ((this.kv('state') || {}).page | 0);
        st.by = pid; this.kv('state', st); this.cast({ t: 'st', state: st });
        if (turned) {                                                    // 2.69 رسالة نظام في الشات: «أحمد قلّب لـ ص ٤٣» (غ٢)
          const c = { id: rid(10), by: pid, name: a.name, color: a.color, text: '', sys: x.undo ? 'back' : 'turn', p: st.page, ts: now(), ref: null, ai: 0 }, sq = this.seq();
          this.sql.exec('INSERT INTO chat (id, v, seq) VALUES (?, ?, ?)', c.id, JSON.stringify(c), sq); this.sql.exec('DELETE FROM chat WHERE seq <= ?', sq - NC.chatKeep); this.cast({ t: 'chat', c, seq: sq }); await this.report();
        }
        return;
      }
      case 'grant': {                                                    // المضيف يمنح الكلام أو يسحبه، أو يجعل أحداً مقدّماً
        if (!this.isHost(a)) return; const tw = this.s.getWebSockets().find((w) => { const p = w.deserializeAttachment(); return p && p.id === x.id; }); if (!tw) return; const tp = tw.deserializeAttachment();
        const g = this.kv('grants') || []; if (x.speak && !g.includes(tp.em)) g.push(tp.em); if (x.speak === false) { g.splice(g.indexOf(tp.em) >>> 0, g.includes(tp.em) ? 1 : 0); tp.mic = false; tp.hand = false; tw.serializeAttachment(tp); } this.kv('grants', g);
        if (x.speak) { tp.hand = false; tw.serializeAttachment(tp); }
        this.send(tw, { t: 'grant', speak: !!x.speak }); await this.provPerm(tp); return this.cast({ t: 'pres', id: tp.id, mic: tp.mic, hand: tp.hand, mode: tp.mode, page: tp.page, canSpeak: !!x.speak });
      }
      case 'consent': {                                                  // موافقة كل حاضر على الملاحظات الذكية قبل أي تفريغ
        const c = this.kv('consent') || []; const has = c.includes(pid); if (x.on && !has) c.push(pid); if (!x.on && has) c.splice(c.indexOf(pid), 1); this.kv('consent', c); return this.cast({ t: 'consent', ids: c });
      }
      case 'note': {                                                     // سطر تفريغ (بعد موافقة صاحبه) أو ملاحظة يدوية أو ناتج المساعد
        if ((x.k === 'tr') && !(this.kv('consent') || []).includes(pid)) return; const v = x.v || {}, sq = this.seq();
        const n = { id: clean(x.id, 40) || rid(10), k: ['tr', 'mine', 'ai', 'q', 'todo', 'board'].includes(x.k) ? x.k : 'mine', txt: clean(v.txt, 4000), p: v.p | 0, name: a.name, color: a.color, by: pid, em: a.em, ts: now(), ai: v.ai && typeof v.ai === 'object' ? v.ai : null };
        if (x.op === 'del') { const o = this.sql.exec('SELECT v FROM note WHERE id = ?', n.id).toArray()[0]; if (!o) return; const ov = JSON.parse(o.v); if (ov.by !== pid && ov.em !== a.em && !this.isHost(a)) return; this.sql.exec('DELETE FROM note WHERE id = ?', n.id); return this.cast({ t: 'note', op: 'del', id: n.id }); }
        if (!n.txt && !n.ai) return; this.sql.exec('INSERT INTO note (id, v, seq) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET v = excluded.v, seq = excluded.seq', n.id, JSON.stringify(n), sq); return this.cast({ t: 'note', op: 'put', v: Object.assign({}, n, { em: undefined }) });
      }
      case 'vid': return this.vid(ws, a, x);
      case 'vtr': return this.vtr(ws, a, x);
      case 'ses': return this.ses(ws, a, x);      // 2.72 وضع الجلسة
      case 'poll': return this.poll(ws, a, x);
      case 'aimsg': {                                                    // ناتج المساعد يُنشر في المحادثة باسمه (الطالب هو من استدعاه)
        const text = clean(x.text, 4000); if (!text) return; const c = { id: rid(10), by: pid, name: 'Nutrition AI', asker: a.name, color: '#5B4BC4', text, ts: now(), ref: x.ref && typeof x.ref === 'object' ? { p: x.ref.p | 0, q: clean(x.ref.q, 200) } : null, ai: 1, kind: clean(x.kind, 12) };
        const sq = this.seq(); this.sql.exec('INSERT INTO chat (id, v, seq) VALUES (?, ?, ?)', c.id, JSON.stringify(c), sq); return this.cast({ t: 'chat', c, seq: sq });
      }
    }
  }
  ctl(a) { const st = this.kv('state') || {}; return this.isHost(a) || (!!st.presenter && st.presenter === a.id); }
  vidAt(v) { return !v ? 0 : v.playing ? Math.max(0, Math.min(v.dur || 1e9, v.pos + (now() - v.at) / 1000 * v.rate)) : v.pos; }      // مكان التشغيل دلوقتي بساعة الخادم
  async vid(ws, a, x) {                                               // 2.70 الفيديو المشترك: الخادم بيحفظ حالة صغيرة (شغال/واقف، المكان، السرعة، وقت الخادم) وكل جهاز بيظبط نفسه عليها
    let v = this.kv('vid'); const op = String(x.op || ''), m = this.kv('meta') || {};
    const P = (q) => { const n = +q; return isFinite(n) && n >= 0 ? Math.min(n, v && v.dur ? v.dur : 86400) : null; };
    if (op === 'hold') {                                              // «استنى، عندي سؤال»: أي حاضر يوقف للكل، مرة كل ٢٠ ثانية للشخص
      if (!v || !v.playing) return; if (m.perms && m.perms.hold === false && !this.ctl(a)) return this.send(ws, { t: 'err', code: 'hold', error: 'المضيف قفل إيقاف الفيديو' });
      const hk = this.hold || (this.hold = {}); if (now() - (hk[a.em || a.id] || 0) < NC.holdGap) return this.send(ws, { t: 'err', code: 'hold', error: 'استنى شوية قبل ما توقف تاني' }); hk[a.em || a.id] = now();
      Object.assign(v, { pos: this.vidAt(v), playing: 0, at: now(), by: a.id, hold: a.name }); this.kv('vid', v); return this.cast({ t: 'vid', v, why: 'hold', name: a.name });
    }
    if (!this.ctl(a)) return this.send(ws, { t: 'err', code: 'present', error: 'المضيف أو المقدّم بس يتحكم في الفيديو' });
    if (op === 'load') {
      const kind = x.kind === 'file' ? 'file' : 'yt', ref = String(x.ref || '');
      if (kind === 'yt' && !/^[A-Za-z0-9_-]{11}$/.test(ref)) return this.send(ws, { t: 'err', code: 'vid', error: 'لينك يوتيوب مش مظبوط' });
      if (kind === 'file' && !(this.env.NC_DEV === '1' && /^\/nc\/test\/[a-z0-9_-]{1,40}\.(mp4|webm)$/.test(ref))) return this.send(ws, { t: 'err', code: 'vid', error: 'الفيديو المؤقت بيترفع من زرار «ارفع فيديو مؤقت»' });
      await this.vidDrop(); this.vtrReset();                             // فيديو واحد بس في الغرفة: القديم المرفوع يتمسح (ومعاه تفريغه)
      v = { id: rid(8), kind, ref, title: clean(x.title, 120), dur: 0, playing: 0, pos: Math.max(0, +x.start || 0), rate: 1, at: now(), by: a.id, hold: '', ch: [] };
      this.kv('vid', v); const st = this.kv('state') || {}; st.mode = 'video'; st.by = a.id; this.kv('state', st); this.cast({ t: 'vid', v, why: 'load', name: a.name }); return this.cast({ t: 'st', state: st });
    }
    if (op === 'clear') { await this.vidDrop(); this.vtrReset(); this.kv('vid', null); const st = this.kv('state') || {}; if (st.mode === 'video') { st.mode = m.hasBook ? 'book' : 'board'; this.kv('state', st); this.cast({ t: 'st', state: st }); } return this.cast({ t: 'vid', v: null, why: 'clear' }); }
    if (!v) return;
    if (op === 'dur') { const d = +x.dur; if (isFinite(d) && d > 0 && d < 86400 && !v.dur) { v.dur = Math.round(d * 10) / 10; this.kv('vid', v); this.cast({ t: 'vid', v, why: 'dur' }); } return; }
    if (op === 'play' || op === 'pause' || op === 'seek') { const p = P(x.pos); v.pos = p === null ? this.vidAt(v) : p; if (op !== 'seek') v.playing = op === 'play' ? 1 : 0; v.hold = ''; }
    else if (op === 'rate') { const r = +x.rate; if (![0.75, 1, 1.25, 1.5, 1.75, 2].includes(r)) return; v.pos = this.vidAt(v); v.rate = r; }
    else if (op === 'chap') {                                         // 2.71 فصول المحاضرة: المضيف أو المقدّم يحط عنوان عند وقت، أو يشيله (الوقت بس اللي بيتغير، التشغيل لأ)
      const t = +x.at; if (!isFinite(t) || t < 0 || t > 86400) return; const at = Math.round(t * 10) / 10, L = (v.ch || []).filter((c) => Math.abs(c.t - at) >= 1);
      if (!x.del) { const ti = clean(x.title, 80); if (!ti) return; if (L.length >= NC.chMax) return this.send(ws, { t: 'err', code: 'vid', error: 'وصلت لأقصى عدد فصول' }); L.push({ t: at, title: ti }); }
      v.ch = L.sort((p, q) => p.t - q.t); this.kv('vid', v); return this.cast({ t: 'vid', v, why: 'chap', name: a.name });
    }
    else return;
    v.at = now(); v.by = a.id; this.kv('vid', v); return this.cast({ t: 'vid', v, why: op, name: a.name });
  }
  vtrReset(quiet) { if (this.kv('vtr') || this.kv('vlec')) { this.kv('vtr', null); this.kv('vlec', null); if (!quiet) this.cast({ t: 'vtr', op: 'reset' }); } }      // عند القفل: من غير بث، عشان النسخة اللي على الأجهزة تدخل ملف المذاكرة
  vtr(ws, a, x) {                                                     // 2.72 تفريغ صوت الفيديو المؤقت: جهاز المضيف/المقدّم بيبعت المقاطع المتفرّغة، والكل بيشوف النص؛ وبيتمسح مع الفيديو
    const v = this.kv('vid'), op = String(x.op || ''); if (!v || (v.kind !== 'file' && v.kind !== 'yt') || String(x.vid || '') !== v.id) return;      // 2.77 يوتيوب كمان (صوت التبويب)
    if (!this.ctl(a)) return this.send(ws, { t: 'err', code: 'present', error: 'المضيف أو المقدّم بس يفرّغ الفيديو' });
    const lim = (v.dur || 86400) + 5, T = (n) => { n = +n; return isFinite(n) && n >= 0 && n <= lim ? Math.round(n * 10) / 10 : null; };
    if (op === 'on') { const o = this.kv('vtr') || { vid: v.id, segs: [] }; o.vid = v.id; o.on = x.on ? 1 : 0; o.by = a.name; this.kv('vtr', o); return this.cast({ t: 'vtr', op: 'on', on: o.on, by: a.name }); }
    if (op === 'add') {
      const o = this.kv('vtr') || { vid: v.id, segs: [], on: 1, by: a.name }; if (o.segs.length >= NC.trMax) return this.send(ws, { t: 'err', code: 'vtr', error: 'التفريغ وصل لأقصى طول' });
      const add = (Array.isArray(x.segs) ? x.segs : []).slice(0, 60).map((z) => ({ t: T(z && z.t), e: T(z && z.e), x: clean(z && z.x, 400) })).filter((z) => z.t !== null && z.x && !o.segs.some((q) => Math.abs(q.t - z.t) < 0.6 && q.x === z.x));
      if (!add.length) return; add.forEach((z) => { if (z.e === null || z.e < z.t) z.e = z.t; }); o.segs = o.segs.concat(add).sort((p, q) => p.t - q.t).slice(0, NC.trMax); this.kv('vtr', o);
      return this.cast({ t: 'vtr', op: 'add', segs: add });
    }
    if (op === 'lec') {                                               // نتيجة «أدوات المذاكرة» (فهرس، مصطلحات، أرقام، كويز) — نص منقّى بس
      const r = x.res && typeof x.res === 'object' ? x.res : {}, A = (L, n) => (Array.isArray(L) ? L : []).slice(0, n);
      const mi = r.mind && typeof r.mind === 'object' ? r.mind : {};
      const res = { summary: A(r.summary, 10).map((z) => ({ h: clean(z && z.h, 80), pts: A(z && z.pts, 8).map((y) => clean(y, 320)).filter(Boolean) })).filter((z) => z.h && z.pts.length),      // 2.73 الملخص الشامل والمخطط الذهني
        mind: { c: clean(mi.c, 60), b: A(mi.b, 7).map((z) => ({ l: clean(z && z.l, 40), k: A(z && z.k, 5).map((y) => clean(y, 50)).filter(Boolean) })).filter((z) => z.l) },
        outline: A(r.outline, 10).map((z) => ({ t: T(z && z.t), title: clean(z && z.title, 80) })).filter((z) => z.t !== null && z.title),
        terms: A(r.terms, 12).map((z) => ({ t: clean(z && z.t, 60), d: clean(z && z.d, 220) })).filter((z) => z.t && z.d),
        nums: A(r.nums, 12).map((z) => ({ n: clean(z && z.n, 40), what: clean(z && z.what, 160), t: T(z && z.t) })).filter((z) => z.n && z.what),
        quiz: A(r.quiz, 6).map((z) => ({ q: clean(z && z.q, 240), opts: A(z && z.opts, 4).map((y) => clean(y, 90)), a: (z && z.a) | 0, why: clean(z && z.why, 220) })).filter((z) => z.q && z.opts.length === 4 && z.opts.every(Boolean) && z.a >= 0 && z.a <= 3) };
      const L = { vid: v.id, res, at: now(), by: a.name }; this.kv('vlec', L); return this.cast({ t: 'vtr', op: 'lec', lec: L });
    }
  }
  async vidDrop(idle) {                                               // 2.71 مسح الفيديو المؤقت من R2 (وأي رفع ناقص) — عند الإنهاء والتبديل والشيل وبعد ربع ساعة فاضية
    const B = this.env.NCV, f = this.kv('vfile'), up = this.kv('vup');
    if (B && up && up.uid) { try { await B.resumeMultipartUpload(up.key, up.uid).abort(); } catch (e) { /* اتلغى أو خلص */ } }
    if (B && f) { try { await B.delete(f.key); } catch (e) { /* قاعدة اليوم هتمسحه */ } }
    if (up) this.kv('vup', null); if (f) { this.kv('vfile', null); this.vtrReset(); }      // 2.72 التفريغ وأدوات المذاكرة بيتمسحوا مع الفيديو
    if (idle && !f) this.vtrReset(1);                                    // 2.77 تفريغ يوتيوب (مفيش ملف): بيتمسح برضه بعد ربع ساعة فاضية
    if (idle && f) { const v = this.kv('vid'); if (v && v.kind === 'file') { this.kv('vid', null); const st = this.kv('state') || {}, m = this.kv('meta') || {}; if (st.mode === 'video') { st.mode = m.hasBook ? 'book' : 'board'; this.kv('state', st); } } }
  }
  async vup(req, u, em, m) {                                          // 2.71 رفع الفيديو المؤقت: أجزاء ٨ ميجا لـ R2 multipart، والعرض للكل بعد آخر جزء
    const B = this.env.NCV; if (!B) return J({ ok: false, code: 'off', error: 'رفع الفيديو مش متاح على الخادم ده' }, 503);
    if (m.ended) return J({ ok: false, code: 'ended', error: 'الجلسة انتهت' }, 410);
    const pid = u.searchParams.get('pid') || '', ws = this.s.getWebSockets().find((w) => { const p = w.deserializeAttachment(); return p && p.id === pid && p.em === em; });
    const a = ws && ws.deserializeAttachment(); if (!a || !this.ctl(a)) return J({ ok: false, code: 'present', error: 'المضيف أو المقدّم بس يرفع فيديو' }, 403);
    if (req.method === 'DELETE') { const up = this.kv('vup'); if (up && up.uid) { try { await B.resumeMultipartUpload(up.key, up.uid).abort(); } catch (e) { /* */ } } this.kv('vup', null); return J({ ok: true }); }
    const GB = 'الحد ' + Math.round(NC.maxVid / 1073741824) + ' جيجا للفيديو', parts = +(u.searchParams.get('parts') || 1), part = +(u.searchParams.get('part') || 0), size = +(u.searchParams.get('size') || 0), upId = String(u.searchParams.get('up') || '').slice(0, 40);
    if (!(size > 0 && size <= NC.maxVid && parts === Math.max(1, Math.ceil(size / NC.part)) && part >= 0 && part < parts && /^[a-z0-9]{6,40}$/.test(upId))) return J({ ok: false, code: 'size', error: GB }, 413);
    const buf = new Uint8Array(await req.arrayBuffer()), want = part < parts - 1 ? NC.part : size - NC.part * (parts - 1);
    if (buf.length !== want) return J({ ok: false, code: 'size', error: 'حجم جزء غير صحيح' }, 400);
    if (part === 0) {
      const ext = vsniff(buf); if (!ext) return J({ ok: false, code: 'type', error: 'الصيغ المسموحة: MP4 وWebM وMOV وMP3 وM4A' }, 400);
      const old = this.kv('vup'); if (old && old.uid) { try { await B.resumeMultipartUpload(old.key, old.uid).abort(); } catch (e) { /* */ } }
      const key = 'v/' + m.id + '/' + rid(12), mp = await B.createMultipartUpload(key, { httpMetadata: { contentType: VMIME[ext] }, customMetadata: { room: m.id } });
      const d = +u.searchParams.get('dur');
      this.kv('vup', { id: upId, key, uid: mp.uploadId, parts, size, next: 0, tags: [], ext, by: a.id, name: clean(u.searchParams.get('name') || '', 120), dur: isFinite(d) && d > 0 && d < 86400 ? Math.round(d * 10) / 10 : 0 });
      if (this.kv('vdel')) this.kv('vdel', 0);
    }
    const st = this.kv('vup'); if (!st || st.id !== upId || st.parts !== parts || st.size !== size) return J({ ok: false, code: 'up', error: 'الرفع اتقطع، ابدأ من الأول' }, 409);
    if (part !== st.next) { if (part < st.next) return J({ ok: true, part, dup: true }); return J({ ok: false, code: 'up', error: 'جزء ناقص، ابدأ من الأول' }, 409); }
    let pr; try { pr = await B.resumeMultipartUpload(st.key, st.uid).uploadPart(part + 1, buf); } catch (e) { return J({ ok: false, code: 'r2', error: 'التخزين ماردّش، بنحاول تاني' }, 503); }
    const s2 = this.kv('vup'); if (!s2 || s2.id !== upId) return J({ ok: false, code: 'up', error: 'الرفع اتلغى' }, 409);
    s2.tags.push({ partNumber: pr.partNumber, etag: pr.etag }); s2.next = part + 1; this.kv('vup', s2);
    if (s2.next < parts) return J({ ok: true, part, next: s2.next });
    try { await B.resumeMultipartUpload(s2.key, s2.uid).complete(s2.tags); } catch (e) { this.kv('vup', null); return J({ ok: false, code: 'r2', error: 'تعذّر تجميع الفيديو، ارفعه تاني' }, 500); }
    this.kv('vup', null); const old = this.kv('vfile'); if (old) { try { await B.delete(old.key); } catch (e) { /* */ } }
    const f = { id: rid(10), key: s2.key, size, type: VMIME[s2.ext], at: now() }; this.kv('vfile', f);
    const v = { id: rid(8), kind: 'file', ref: 'vid?f=' + f.id, title: s2.name || 'فيديو مؤقت', dur: s2.dur, playing: 0, pos: 0, rate: 1, at: now(), by: a.id, hold: '', audio: s2.ext === 'mp3' || s2.ext === 'm4a' ? 1 : 0, ch: [] };
    this.kv('vid', v); const sx = this.kv('state') || {}; sx.mode = 'video'; sx.by = a.id; this.kv('state', sx); this.cast({ t: 'vid', v, why: 'load', name: a.name }); this.cast({ t: 'st', state: sx });
    return J({ ok: true, done: 1, vid: v.id });
  }
  lost(a, vt) {                                                      // «مش فاهم» الجماعي: ٣ أشخاص (أو ٣٠٪ من الحاضرين، ٢ على الأقل) في نفس الـ٣٠ ثانية ⇐ تنبيه للمضيف والمقدّم بس
    const L = (this.lostL || []).filter((l) => now() - l.ts < 600000); L.push({ who: a.em || a.id, vt, ts: now() }); this.lostL = L;
    const near = L.filter((l) => Math.abs(l.vt - vt) <= 15), who = new Set(near.map((l) => l.who)).size, n = new Set(this.peers().map((p) => p.em || p.id)).size;
    const need = Math.max(2, Math.min(3, Math.ceil(n * 0.3))); if (who < need) return;
    const at = Math.min.apply(null, near.map((l) => l.vt)); if ((this.lostAt || []).some((t) => Math.abs(t - at) <= 30)) return; this.lostAt = (this.lostAt || []).concat(at).slice(-50);
    for (const w of this.s.getWebSockets()) { const p = w.deserializeAttachment(); if (p && this.ctl(p)) this.send(w, { t: 'lost', vt: at, n: who }); }
  }
  async poll(ws, a, x) {                                              // سؤال سريع: المضيف يسأل (والفيديو يقف)، وكل واحد صوت واحد، والنتيجة للكل
    const L = this.kv('polls') || [], op = String(x.op || '');
    if (op === 'new') {
      if (!this.ctl(a)) return this.send(ws, { t: 'err', code: 'present', error: 'المضيف أو المقدّم بس يسأل' });
      const q = clean(x.q, 200), opts = (Array.isArray(x.opts) ? x.opts : []).map((o) => clean(o, 80)).filter(Boolean).slice(0, 4); if (!q || opts.length < 2) return this.send(ws, { t: 'err', code: 'poll', error: 'اكتب السؤال واختيارين على الأقل' });
      L.forEach((p) => { p.open = 0; }); const v = this.kv('vid'), p = { id: rid(8), q, opts, votes: {}, open: 1, vt: v ? Math.round(this.vidAt(v)) : -1, ts: now(), by: a.name };
      L.push(p); this.kv('polls', L.slice(-NC.pollMax));
      if (v && v.playing) { Object.assign(v, { pos: this.vidAt(v), playing: 0, at: now(), by: a.id, hold: '' }); this.kv('vid', v); this.cast({ t: 'vid', v, why: 'poll', name: a.name }); }
      return this.cast({ t: 'poll', p: pollPub(p) });
    }
    const p = L.find((z) => z.id === String(x.id || '')); if (!p) return;
    if (op === 'vote') { const i = x.i | 0; if (!p.open || i < 0 || i >= p.opts.length) return; p.votes[a.em || a.id] = i; }
    else if (op === 'close') { if (!this.ctl(a)) return; p.open = 0; }
    else return;
    this.kv('polls', L); return this.cast({ t: 'poll', p: pollPub(p) });
  }
  async webSocketClose(ws) { await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }
  async gone(ws) {
    const a = ws.deserializeAttachment(); if (!a) return; try { ws.close(1000, 'bye'); } catch (e) { /* */ }
    this.cast({ t: 'leave', id: a.id }, ws); this.sesGone(a); const st = this.kv('state'); if (st && st.presenter === a.id) { st.presenter = ''; st.follow = 0; this.kv('state', st); this.cast({ t: 'st', state: st }, ws); }
    const c = this.kv('consent') || []; if (c.includes(a.id)) { c.splice(c.indexOf(a.id), 1); this.kv('consent', c); }
    await this.provDrop(a);
    if (!this.peers(ws).length) { const v = this.kv('via'); if (v === 'st' || v === 'dy') await this.provEnd(v); this.kv('via', ''); this.kv('rbad', []);
      if (this.kv('vfile') || this.kv('vup') || this.kv('vtr') || this.kv('vlec')) { const t = now() + num(this.env.NC_VID_IDLE_MS, NC.vidIdle); this.kv('vdel', t); const cur = await this.s.storage.getAlarm(); if (!cur || cur > t) await this.s.storage.setAlarm(t); } }
    await this.report(ws);
  }
}

// ---------- المسارات داخل hessanu (/api/nc/*): يستدعيها index.mjs بعد التحقق من الجلسة
export async function ncApi(req, env, url, who, displayName) {
  if (!env.NC_ROOM || !env.NC_LOBBY) return J({ ok: false, code: 'off', error: 'Nutrition Coffee غير مفعّل على هذا الخادم بعد' }, 503);
  const p = url.pathname.replace(/^\/api\/nc/, ''), H = { 'x-nc-email': who.email, 'x-nc-name': displayName };
  const lobby = env.NC_LOBBY.get(env.NC_LOBBY.idFromName('lobby'));
  if (who.guest) {                                                    // الضيف: غرفته بس، ومن غير دليل ولا إنشاء ولا رفع ولا إنهاء
    if (p === '/me') return J({ ok: true, guest: true, name: displayName, room: who.room });
    const g = /^\/room\/([a-z0-9]{10})\/(info|ws|book|av|avfail|vid)$/.exec(p); if (!g || g[1] !== who.room || req.method !== (g[2] === 'avfail' ? 'POST' : 'GET')) return J({ ok: false, code: 'guest', error: 'الضيف يدخل غرفته بس' }, 403);
    const room = env.NC_ROOM.get(env.NC_ROOM.idFromName(g[1])), fwd = new URL('https://nc/' + g[2]); fwd.search = url.search;
    if (g[2] === 'vid') return vidServe(req, env, room, url, Object.assign({}, H, { 'x-nc-guest': who.gk }));
    return room.fetch(new Request(fwd, { method: req.method, headers: Object.assign({}, H, { 'x-nc-guest': who.gk }, rh(req)) }));
  }
  if (p === '/me') return J({ ok: true, email: who.email, name: displayName });
  if (p === '/use' && req.method === 'GET') {                       // استهلاك الشهر من الصوت مقابل الحدود (أرقام بس، من غير أي بيانات حاضرين)
    const u = await (await lobby.fetch('https://nc/use')).json(); return J({ ok: true, month: u.month, st: { on: provOn(env, 'st'), min: Math.round(u.st || 0), cap: provCap(env, 'st') }, dy: { on: provOn(env, 'dy'), min: Math.round(u.dy || 0), cap: provCap(env, 'dy') }, lk: { on: lkOn(env), min: Math.round(u.lk), cap: lkCap(env) }, turn: { on: !!(env.CF_TURN_KEY_ID && env.CF_TURN_TOKEN), gb: +(u.turn / 1e9).toFixed(3), mb: +(u.turn / 1e6).toFixed(2), cap: turnCap(env) / 1e9 } });
  }
  if (p === '/rooms' && req.method === 'GET') return lobby.fetch('https://nc/list', { headers: H });
  if (p === '/rooms' && req.method === 'POST') {
    let o; try { o = JSON.parse((await req.text()).slice(0, 8000)); } catch (e) { return J({ ok: false, code: 'json' }, 400); }
    const { r, err } = normRoom(o); if (err) return J({ ok: false, code: 'room', error: err }, 400);
    const id = rid(10), m = Object.assign(r, { id, host: who.email, hostName: displayName, hostColor: COLORS[0], key: r.priv === 'invite' ? rid(16) : '', created: now(), hasBook: 0 });
    const room = env.NC_ROOM.get(env.NC_ROOM.idFromName(id)); const ir = await room.fetch('https://nc/init', { method: 'POST', body: JSON.stringify(m), headers: H }); if (!ir.ok) return J({ ok: false, code: 'init', error: 'تعذر إنشاء الغرفة' }, 500);
    await lobby.fetch('https://nc/put', { method: 'POST', body: JSON.stringify(m) });
    return J({ ok: true, id, key: m.key });
  }
  const mm = /^\/room\/([a-z0-9]{10})\/(info|ws|book|end|av|avfail|glink|vid|vup)$/.exec(p); if (!mm) return J({ ok: false, code: 'path' }, 404);
  const room = env.NC_ROOM.get(env.NC_ROOM.idFromName(mm[1])), fwd = new URL('https://nc/' + mm[2]); fwd.search = url.search;
  if (mm[2] === 'vid') return req.method === 'GET' || req.method === 'HEAD' ? vidServe(req, env, room, url, H) : J({ ok: false, code: 'method' }, 405);
  return room.fetch(new Request(fwd, { method: req.method, headers: Object.assign({}, H, rh(req)), body: req.method === 'PUT' || req.method === 'POST' ? req.body : undefined }));
}

// ---------- 2.71 تشغيل الفيديو المؤقت بالأجزاء (Range) من R2 مباشرة في الـWorker، والغرفة بتأكد الصلاحية بس (فالبايتات ماتعديش على الـDO)
async function vidServe(req, env, room, url, H) {
  if (!env.NCV) return J({ ok: false, code: 'off' }, 503);
  const q = new URL('https://nc/vidkey'); q.search = url.search; const ck = await room.fetch(new Request(q, { headers: H })), f = await ck.json().catch(() => ({}));
  if (!ck.ok || !f.ok) return J(f, ck.status || 404);
  const len = f.size, tag = '"' + String(url.searchParams.get('f') || '') + '-' + len + '"', base = { 'content-type': f.type, 'accept-ranges': 'bytes', etag: tag, 'cache-control': 'private, max-age=3600, no-transform' };
  let a = 0, b = len - 1, part = false; const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || ''), ir = req.headers.get('if-range');
  if (rg && (!ir || ir === tag)) {
    if (rg[1] === '' && rg[2] !== '') a = Math.max(0, len - +rg[2]); else if (rg[1] !== '') { a = +rg[1]; if (rg[2] !== '') b = Math.min(len - 1, +rg[2]); }
    if (a >= len || a > b) return new Response(null, { status: 416, headers: Object.assign({}, base, { 'content-range': 'bytes */' + len }) });
    part = true;
  }
  const h = Object.assign({}, base, { 'content-length': String(b - a + 1) }, part ? { 'content-range': 'bytes ' + a + '-' + b + '/' + len } : {});
  if (req.method === 'HEAD') return new Response(null, { status: part ? 206 : 200, headers: h });
  const o = await env.NCV.get(f.key, { range: { offset: a, length: b - a + 1 } }); if (!o || !o.body) return J({ ok: false, code: 'novid', error: 'الفيديو ده اتمسح' }, 404);
  return new Response(o.body, { status: part ? 206 : 200, headers: h });
}
// كنس كل ساعة (Cron في index.mjs): أي فيديو مؤقت عدّى عليه يوم يتمسح، حتى لو الغرفة ماتقفلتش أو المنبّه فشل
export async function ncSweep(env) {
  if (!env.NCV) return 0; let cur, n = 0; const old = now() - num(env.NC_VID_KEEP_MS, NC.vidKeep);      // NC_VID_* للتجارب بس
  for (let i = 0; i < 20; i++) {
    const L = await env.NCV.list({ prefix: 'v/', cursor: cur, limit: 1000 }), dead = L.objects.filter((o) => +new Date(o.uploaded) < old).map((o) => o.key);
    if (dead.length) { await env.NCV.delete(dead); n += dead.length; }
    if (!L.truncated) break; cur = L.cursor;
  }
  return n;
}

// ---------- 2.63 واجهة الضيوف العامة (من غير جلسة): بيانات الغرفة من رابط الضيوف، والتحقق قبل الكوكي
export async function ncGuestInfo(env, r, g) {
  if (!env.NC_ROOM || !/^[a-z0-9]{10}$/.test(r || '') || !/^g[a-z0-9]{15}$/.test(g || '')) return { ok: false, code: 'glink', error: 'الرابط ناقص أو مش صحيح' };
  const room = env.NC_ROOM.get(env.NC_ROOM.idFromName(r)); return (await room.fetch('https://nc/ginfo?g=' + g)).json();
}
export const ncClean = clean;
function rh(req) { const o = {}; for (const k of ['upgrade', 'range', 'if-range']) { const v = req.headers.get(k); if (v) o[k] = v; } return o; }   // رؤوس بتعدّي للغرفة
Object.assign(NcRoom.prototype, sesMixin);      // 2.72 وضع الجلسة (nc_ses.mjs)
