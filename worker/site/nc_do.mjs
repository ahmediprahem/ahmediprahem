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
export const NC = { maxBook: 150 * 1024 * 1024, chunk: 1024 * 1024, part: 8 * 1024 * 1024, maxPeers: 24, maxSpeakers: 8, maxSpeakersLk: 20, chatKeep: 400, elMax: 6000, hlMax: 3000, msgMax: 90000, txtMax: 2000 };
const COLORS = ['#287E91', '#E0785A', '#7B6CD9', '#2F9E6E', '#D9A13B', '#C2577E', '#3E7CC9', '#8A6B4E'];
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
export async function lkJwt(env, claims, ttl) {                    // رمز LiveKit (JWT HS256) يُوقّع هنا فقط؛ السر لا يغادر الخادم
  const t = Math.floor(now() / 1000), h = b64u(te.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))), p = b64u(te.encode(JSON.stringify(Object.assign({ iss: env.LIVEKIT_API_KEY, nbf: t - 10, exp: t + (ttl || 600) }, claims))));
  const k = await crypto.subtle.importKey('raw', te.encode(env.LIVEKIT_API_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return h + '.' + p + '.' + b64u(await crypto.subtle.sign('HMAC', k, te.encode(h + '.' + p)));
}
export async function lkCall(env, method, body) {                   // واجهة إدارة الغرف (Twirp): تحديث صلاحية الكلام، طرد، إنهاء
  if (!lkOn(env)) return null;
  try {
    const tok = await lkJwt(env, { video: { room: body.room, roomAdmin: true, roomCreate: true } }, 120), base = String(env.LIVEKIT_URL).replace(/^ws/, 'http').replace(/\/+$/, '');
    const r = await fetch(base + '/twirp/livekit.RoomService/' + method, { method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    return r.ok ? await r.json().catch(() => ({})) : null;
  } catch (e) { return null; }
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
    book: clean(o.book, 120), perms: { speak: PERM.includes(p.speak) ? p.speak : 'all', draw: PERM.includes(p.draw) ? p.draw : 'all', note: PERM.includes(p.note) ? p.note : 'all', ai: p.ai === false ? false : true } };
  if (r.title.length < 3) return { err: 'اكتب عنوان الغرفة (٣ حروف على الأقل)' };
  if (r.starts && r.starts < now() - 3600e3) return { err: 'موعد الجلسة فات' };
  return { r };
}
const pub = (m, n, spk) => ({ id: m.id, title: m.title, topic: m.topic, type: m.type, aud: m.aud, priv: m.priv, comm: m.comm, starts: m.starts, dur: m.dur, book: m.book, hasBook: !!m.hasBook, host: m.hostName, hostColor: m.hostColor, created: m.created, n: n || 0, spk: spk || [], live: (n || 0) > 0, ended: !!m.ended });

export class NcLobby {
  constructor(state, env) { this.s = state; this.env = env; this.sql = state.storage.sql; this.sql.exec('CREATE TABLE IF NOT EXISTS use (k TEXT PRIMARY KEY, n REAL DEFAULT 0)'); this.sql.exec('CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, j TEXT NOT NULL, host TEXT NOT NULL, priv TEXT, n INTEGER DEFAULT 0, spk TEXT DEFAULT \'[]\', seen INTEGER DEFAULT 0, created INTEGER)'); }
  async fetch(req) {
    const u = new URL(req.url), em = req.headers.get('x-nc-email') || '';
    if (u.pathname === '/list') {
      const rows = this.sql.exec('SELECT j, host, n, spk, priv FROM rooms ORDER BY created DESC LIMIT 200').toArray(), out = [];
      for (const r of rows) { const m = JSON.parse(r.j); if (m.ended && now() - m.ended > 864e5) continue; if (r.priv === 'invite' && r.host !== em) continue; const p = pub(m, r.n, JSON.parse(r.spk || '[]')); p.mine = r.host === em; out.push(p); }
      return J({ ok: true, rooms: out, t: now() });
    }
    if (u.pathname === '/put' && req.method === 'POST') { const m = await req.json(); this.sql.exec('INSERT INTO rooms (id, j, host, priv, created) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET j = excluded.j, priv = excluded.priv', m.id, JSON.stringify(m), m.host, m.priv, m.created); return J({ ok: true }); }
    if (u.pathname === '/live' && req.method === 'POST') { const x = await req.json(); this.sql.exec('UPDATE rooms SET n = ?, spk = ?, seen = ? WHERE id = ?', x.n | 0, JSON.stringify((x.spk || []).slice(0, 6)), now(), x.id); return J({ ok: true }); }
    if (u.pathname === '/use') { const m = month(), g = (k) => { const r = this.sql.exec('SELECT n FROM use WHERE k = ?', k + ':' + m).toArray()[0]; return r ? r.n : 0; }; return J({ ok: true, month: m, lk: g('lk'), turn: g('turn') }); }
    if (u.pathname === '/use/add' && req.method === 'POST') { const x = await req.json(); if (!['lk', 'turn'].includes(x.k) || !(+x.n > 0)) return J({ ok: false }, 400); this.sql.exec('INSERT INTO use (k, n) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET n = use.n + excluded.n', x.k + ':' + month(), +x.n); return J({ ok: true }); }
    if (u.pathname === '/del' && req.method === 'POST') { const x = await req.json(); this.sql.exec('DELETE FROM rooms WHERE id = ?', x.id); return J({ ok: true }); }
    return J({ ok: false }, 404);
  }
}

export class NcRoom {
  constructor(state, env) {
    this.s = state; this.env = env; this.sql = state.storage.sql;
    for (const q of ['CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)', 'CREATE TABLE IF NOT EXISTS el (id TEXT PRIMARY KEY, v TEXT, seq INTEGER)', 'CREATE TABLE IF NOT EXISTS hl (id TEXT PRIMARY KEY, v TEXT, seq INTEGER)',
      'CREATE TABLE IF NOT EXISTS chat (id TEXT PRIMARY KEY, v TEXT, seq INTEGER)', 'CREATE TABLE IF NOT EXISTS note (id TEXT PRIMARY KEY, v TEXT, seq INTEGER)', 'CREATE TABLE IF NOT EXISTS book (i INTEGER PRIMARY KEY, d BLOB)', 'CREATE TABLE IF NOT EXISTS bookup (i INTEGER PRIMARY KEY, d BLOB)']) this.sql.exec(q);
  }
  kv(k, v) { if (v === undefined) { const r = this.sql.exec('SELECT v FROM kv WHERE k = ?', k).toArray()[0]; return r ? JSON.parse(r.v) : null; } this.sql.exec('INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, JSON.stringify(v)); return v; }
  seq() { const n = (this.kv('seq') || 0) + 1; this.kv('seq', n); return n; }
  peers(ex) { return this.s.getWebSockets().filter((w) => w !== ex).map((w) => { try { return w.deserializeAttachment(); } catch (e) { return null; } }).filter(Boolean); }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch (e) { /* مقطوع */ } }
  cast(o, except) { const s = JSON.stringify(o); for (const w of this.s.getWebSockets()) { if (w === except) continue; try { w.send(s); } catch (e) { /* مقطوع */ } } }
  async lobby(path, body) { try { const st = this.env.NC_LOBBY.get(this.env.NC_LOBBY.idFromName('lobby')); await st.fetch('https://nc' + path, { method: 'POST', body: JSON.stringify(body) }); } catch (e) { /* الدليل ثانوي */ } }
  async usage() { try { const st = this.env.NC_LOBBY.get(this.env.NC_LOBBY.idFromName('lobby')); return await (await st.fetch('https://nc/use')).json(); } catch (e) { return { lk: 0, turn: 0 }; } }
  lkRoom() { const m = this.kv('meta'); return 'nc-' + (m ? m.id : 'x'); }
  async lkPerm(p) { if (this.kv('via') !== 'lk') return; const sp = this.can(p, 'speak'); await lkCall(this.env, 'UpdateParticipant', { room: this.lkRoom(), identity: p.id, permission: { canSubscribe: true, canPublish: sp, canPublishData: false, canPublishSources: sp ? ['MICROPHONE'] : [] } }); }
  async alarm() {                                                     // عدّاد دقائق LiveKit: كل دقيقة يُضاف عدد المتصلين بالصوت فعلاً
    const n = this.peers().filter((p) => p.av === 'lk').length; if (!n) return;
    await this.lobby('/use/add', { k: 'lk', n }); await this.s.storage.setAlarm(now() + 60000);
  }
  async report(ex) { const P = this.peers(ex), m = this.kv('meta'); if (!m) return; await this.lobby('/live', { id: m.id, n: new Set(P.map((p) => p.em)).size, spk: P.filter((p) => p.mic).map((p) => p.name).slice(0, 6) }); }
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
    if (u.pathname === '/av' && req.method === 'GET') {               // طريقة الصوت لهذه الغرفة (واحدة للكل): LiveKit أو مباشر بـ TURN
      const pid = u.searchParams.get('pid') || '', ws = this.s.getWebSockets().find((w) => { const p = w.deserializeAttachment(); return p && p.id === pid && p.em === em; }); if (!ws) return J({ ok: false, code: 'pid', error: 'ادخل الغرفة الأول' }, 403);
      const a = ws.deserializeAttachment(), others = this.peers(ws).length, use = await this.usage();
      let via = this.kv('via'); if (!via || !others) { via = lkOn(this.env) && use.lk < lkCap(this.env) ? 'lk' : 'mesh'; this.kv('via', via); }
      if (via === 'lk' && lkOn(this.env)) {
        const sp = this.can(a, 'speak'), token = await lkJwt(this.env, { sub: a.id, name: a.name, video: { room: this.lkRoom(), roomJoin: true, canSubscribe: true, canPublish: sp, canPublishData: false, canPublishSources: sp ? ['microphone'] : [], canUpdateOwnMetadata: false } }, 6 * 3600);
        return J({ ok: true, via: 'lk', url: this.env.LIVEKIT_URL, token, left: Math.max(0, lkCap(this.env) - use.lk) });
      }
      const ic = await iceFor(this.env, use.turn < turnCap(this.env)); return J({ ok: true, via: 'mesh', ice: ic.ice, turn: ic.turn });
    }
    if (u.pathname === '/end' && req.method === 'POST') { if (em !== m.host) return J({ ok: false }, 403); if (this.kv('via') === 'lk') await lkCall(this.env, 'DeleteRoom', { room: this.lkRoom() }); m.ended = now(); this.kv('meta', m); await this.lobby('/put', m); this.cast({ t: 'ended' }); for (const w of this.s.getWebSockets()) try { w.close(4000, 'ended'); } catch (e) { /* */ } return J({ ok: true }); }
    if (u.pathname === '/ws') {
      if (req.headers.get('upgrade') !== 'websocket') return J({ ok: false, error: 'websocket' }, 426);
      if (m.ended) return J({ ok: false, code: 'ended', error: 'الجلسة انتهت' }, 410);
      const P = this.peers(); if (P.length >= NC.maxPeers) return J({ ok: false, code: 'full', error: 'الغرفة ممتلئة' }, 429);
      if (m.priv === 'invite' && em !== m.host && gh === null) { const mem = this.kv('members') || []; if (!mem.includes(em)) { mem.push(em); this.kv('members', mem); } }
      const used = new Set(P.map((p) => p.color)), a = { id: rid(8), em, guest: gh !== null, name: clean(name, 40) || 'ضيف', color: (COLORS.find((c) => !used.has(c)) || COLORS[P.length % COLORS.length]), mic: false, hand: false, at: now(), mode: '', page: 0 };
      const [c, s] = Object.values(new WebSocketPair()); this.s.acceptWebSocket(s); s.serializeAttachment(a);
      const st = this.kv('state'), me = Object.assign({}, a, { host: this.isHost(a), canSpeak: this.can(a, 'speak'), canDraw: this.can(a, 'draw'), canNote: this.can(a, 'note') });
      this.send(s, { t: 'init', me, room: Object.assign(pub(m, P.length + 1), { isHost: em === m.host, key: em === m.host ? m.key : undefined, gk: em === m.host ? m.gk || '' : undefined, perms: m.perms }), peers: P.map((p) => Object.assign({}, p, { em: undefined, host: this.isHost(p) })), state: st, els: this.rows('el'), hls: this.rows('hl'), chat: this.rows('chat').slice(-120), notes: this.rows('note'), seq: this.kv('seq') || 0, consent: this.kv('consent') || [] });
      this.cast({ t: 'join', peer: Object.assign({}, a, { em: undefined, host: this.isHost(a) }) }, s); await this.report();
      return new Response(null, { status: 101, webSocket: c });
    }
    return J({ ok: false }, 404);
  }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > NC.msgMax) return; let x; try { x = JSON.parse(raw); } catch (e) { return; }
    const a = ws.deserializeAttachment(); if (!a) return; const pid = a.id;
    switch (x.t) {
      case 'ping': return this.send(ws, { t: 'pong', ts: x.ts });
      case 'cur': return this.cast({ t: 'cur', id: pid, c: x.c, x: +x.x || 0, y: +x.y || 0, p: x.p | 0, s: x.s ? 1 : 0 }, ws);        // مؤشر حي (لا يُحفظ)
      case 'sel': return this.cast({ t: 'sel', id: pid, ids: (Array.isArray(x.ids) ? x.ids : []).slice(0, 60).map(String) }, ws);
      case 'pres': {                                                     // حالة الحاضر: المايك واليد والوضع والصفحة والكلام
        if (x.mic && !this.can(a, 'speak')) x.mic = false;
        const mx = this.kv('via') === 'lk' ? NC.maxSpeakersLk : NC.maxSpeakers, speakers = this.peers().filter((p) => p.mic && p.id !== pid).length; if (x.mic && !a.mic && speakers >= mx) { this.send(ws, { t: 'err', code: 'speakers', error: 'وصلنا لأقصى عدد متحدثين (' + mx + '). ارفع إيدك وانتظر دورك.' }); x.mic = false; }
        Object.assign(a, { mic: !!x.mic, hand: !!x.hand, mode: clean(x.mode, 10), page: x.page | 0 }); ws.serializeAttachment(a);
        this.cast({ t: 'pres', id: pid, mic: a.mic, hand: a.hand, mode: a.mode, page: a.page }); if ('mic' in x) await this.report(); return;
      }
      case 'av': {                                                       // المتصفح اتصل بصوت LiveKit (للعدّاد) أو فصل
        a.av = x.via === 'lk' && x.on ? 'lk' : ''; ws.serializeAttachment(a); if (a.av === 'lk' && !(await this.s.storage.getAlarm())) await this.s.storage.setAlarm(now() + 60000); return;
      }
      case 'avuse': {                                                    // بايتات وصلت المتصفح عبر TURN (من getStats) — لحد الاستهلاك الشهري
        const t = now(); if (t - (a.useT || 0) < 20000) return; a.useT = t; ws.serializeAttachment(a); const b = Math.max(0, Math.min(+x.b || 0, 3e8)); if (b > 0) await this.lobby('/use/add', { k: 'turn', n: Math.round(b * 1.1) }); return;
      }
      case 'talk': return this.cast({ t: 'talk', id: pid, v: Math.max(0, Math.min(1, +x.v || 0)) }, ws);   // مستوى الصوت للمؤثر البصري
      case 'sig': { const to = this.s.getWebSockets().find((w) => { const p = w.deserializeAttachment(); return p && p.id === x.to; }); if (to) this.send(to, { t: 'sig', from: pid, d: x.d }); return; }
      case 'react': return this.cast({ t: 'react', id: pid, e: clean(x.e, 4), x: +x.x || 0, y: +x.y || 0, c: clean(x.c, 8) });
      case 'chat': { const text = clean(x.text, 1000); if (!text) return; const c = { id: rid(10), by: pid, name: a.name, color: a.color, text, ts: now(), ref: x.ref && typeof x.ref === 'object' ? { p: x.ref.p | 0, q: clean(x.ref.q, 200) } : null, ai: 0 };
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
        const v = x.v || {}, h = { id, k: ['hl', 'note', 'mark'].includes(v.k) ? v.k : 'hl', p: v.p | 0, s: v.s | 0, e: v.e | 0, q: clean(v.q, 600), txt: clean(v.txt, NC.txtMax), col: clean(v.col, 8) || '#F6D76B', by: pid, em: a.em, name: a.name, color: a.color, ts: now(), rep: Array.isArray(v.rep) ? v.rep.slice(-40).map((r) => ({ name: clean(r.name, 40), txt: clean(r.txt, 600), ts: +r.ts || now(), color: clean(r.color, 8) })) : [] };
        const prev = this.sql.exec('SELECT v FROM hl WHERE id = ?', id).toArray()[0];   // الرد على تعليق غيرك لا يغيّر صاحبه ولا نصه
        if (prev) { const o = JSON.parse(prev.v); const own = o.em === a.em || this.isHost(a); Object.assign(h, { by: o.by, em: o.em, name: o.name, color: o.color, ts: o.ts, k: own ? h.k : o.k, p: o.p, s: o.s, e: o.e, q: o.q }); if (!own) { h.txt = o.txt; h.col = o.col; } }
        else if (this.sql.exec('SELECT COUNT(*) AS n FROM hl').toArray()[0].n >= NC.hlMax) return this.send(ws, { t: 'err', code: 'hlmax', error: 'وصلنا لأقصى عدد تظليلات في الغرفة' });
        if (h.e < h.s && h.k !== 'mark') return; this.sql.exec('INSERT INTO hl (id, v, seq) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET v = excluded.v, seq = excluded.seq', id, JSON.stringify(h), sq); return this.cast({ t: 'hl', op: 'put', v: Object.assign({}, h, { em: undefined }), seq: sq });
      }
      case 'st': {                                                       // حالة العرض: المضيف أو المقدّم فقط
        const st = this.kv('state') || {}; if (!this.isHost(a) && st.presenter !== pid) return this.send(ws, { t: 'err', code: 'present', error: 'المضيف أو المقدّم بس يغيّر العرض للكل' });
        if (x.mode && ['book', 'board', 'content'].includes(x.mode)) st.mode = x.mode; if (x.page) st.page = Math.max(1, x.page | 0);
        if ('follow' in x) st.follow = x.follow ? 1 : 0; if (x.vp && typeof x.vp === 'object') st.vp = { x: +x.vp.x || 0, y: +x.vp.y || 0, z: Math.max(0.05, Math.min(8, +x.vp.z || 1)) };
        if ('presenter' in x && this.isHost(a)) st.presenter = clean(x.presenter, 12); if (x.content && typeof x.content === 'object') st.content = { kind: clean(x.content.kind, 10), ref: clean(x.content.ref, 80), title: clean(x.content.title, 120) };
        st.by = pid; this.kv('state', st); return this.cast({ t: 'st', state: st });
      }
      case 'grant': {                                                    // المضيف يمنح الكلام أو يسحبه، أو يجعل أحداً مقدّماً
        if (!this.isHost(a)) return; const tw = this.s.getWebSockets().find((w) => { const p = w.deserializeAttachment(); return p && p.id === x.id; }); if (!tw) return; const tp = tw.deserializeAttachment();
        const g = this.kv('grants') || []; if (x.speak && !g.includes(tp.em)) g.push(tp.em); if (x.speak === false) { g.splice(g.indexOf(tp.em) >>> 0, g.includes(tp.em) ? 1 : 0); tp.mic = false; tp.hand = false; tw.serializeAttachment(tp); } this.kv('grants', g);
        if (x.speak) { tp.hand = false; tw.serializeAttachment(tp); }
        this.send(tw, { t: 'grant', speak: !!x.speak }); await this.lkPerm(tp); return this.cast({ t: 'pres', id: tp.id, mic: tp.mic, hand: tp.hand, mode: tp.mode, page: tp.page, canSpeak: !!x.speak });
      }
      case 'consent': {                                                  // موافقة كل حاضر على الملاحظات الذكية قبل أي تفريغ
        const c = this.kv('consent') || []; const has = c.includes(pid); if (x.on && !has) c.push(pid); if (!x.on && has) c.splice(c.indexOf(pid), 1); this.kv('consent', c); return this.cast({ t: 'consent', ids: c });
      }
      case 'note': {                                                     // سطر تفريغ (بعد موافقة صاحبه) أو ملاحظة يدوية أو ناتج المساعد
        if ((x.k === 'tr') && !(this.kv('consent') || []).includes(pid)) return; const v = x.v || {}, sq = this.seq();
        const n = { id: clean(x.id, 40) || rid(10), k: ['tr', 'mine', 'ai', 'q', 'todo'].includes(x.k) ? x.k : 'mine', txt: clean(v.txt, 4000), p: v.p | 0, name: a.name, color: a.color, by: pid, em: a.em, ts: now(), ai: v.ai && typeof v.ai === 'object' ? v.ai : null };
        if (x.op === 'del') { const o = this.sql.exec('SELECT v FROM note WHERE id = ?', n.id).toArray()[0]; if (!o) return; const ov = JSON.parse(o.v); if (ov.by !== pid && ov.em !== a.em && !this.isHost(a)) return; this.sql.exec('DELETE FROM note WHERE id = ?', n.id); return this.cast({ t: 'note', op: 'del', id: n.id }); }
        if (!n.txt && !n.ai) return; this.sql.exec('INSERT INTO note (id, v, seq) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET v = excluded.v, seq = excluded.seq', n.id, JSON.stringify(n), sq); return this.cast({ t: 'note', op: 'put', v: Object.assign({}, n, { em: undefined }) });
      }
      case 'aimsg': {                                                    // ناتج المساعد يُنشر في المحادثة باسمه (الطالب هو من استدعاه)
        const text = clean(x.text, 4000); if (!text) return; const c = { id: rid(10), by: pid, name: 'Nutrition AI', asker: a.name, color: '#5B4BC4', text, ts: now(), ref: x.ref && typeof x.ref === 'object' ? { p: x.ref.p | 0, q: clean(x.ref.q, 200) } : null, ai: 1, kind: clean(x.kind, 12) };
        const sq = this.seq(); this.sql.exec('INSERT INTO chat (id, v, seq) VALUES (?, ?, ?)', c.id, JSON.stringify(c), sq); return this.cast({ t: 'chat', c, seq: sq });
      }
    }
  }
  async webSocketClose(ws) { await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }
  async gone(ws) {
    const a = ws.deserializeAttachment(); if (!a) return; try { ws.close(1000, 'bye'); } catch (e) { /* */ }
    this.cast({ t: 'leave', id: a.id }, ws); const st = this.kv('state'); if (st && st.presenter === a.id) { st.presenter = ''; st.follow = 0; this.kv('state', st); this.cast({ t: 'st', state: st }, ws); }
    const c = this.kv('consent') || []; if (c.includes(a.id)) { c.splice(c.indexOf(a.id), 1); this.kv('consent', c); }
    if (a.av === 'lk') await lkCall(this.env, 'RemoveParticipant', { room: this.lkRoom(), identity: a.id });
    if (!this.peers(ws).length) this.kv('via', '');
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
    const g = /^\/room\/([a-z0-9]{10})\/(info|ws|book|av)$/.exec(p); if (!g || g[1] !== who.room || req.method !== 'GET') return J({ ok: false, code: 'guest', error: 'الضيف يدخل غرفته بس' }, 403);
    const room = env.NC_ROOM.get(env.NC_ROOM.idFromName(g[1])), fwd = new URL('https://nc/' + g[2]); fwd.search = url.search;
    return room.fetch(new Request(fwd, { method: 'GET', headers: Object.assign({}, H, { 'x-nc-guest': who.gk }, rh(req)) }));
  }
  if (p === '/me') return J({ ok: true, email: who.email, name: displayName });
  if (p === '/use' && req.method === 'GET') {                       // استهلاك الشهر من الصوت مقابل الحدود (أرقام بس، من غير أي بيانات حاضرين)
    const u = await (await lobby.fetch('https://nc/use')).json(); return J({ ok: true, month: u.month, lk: { on: lkOn(env), min: Math.round(u.lk), cap: lkCap(env) }, turn: { on: !!(env.CF_TURN_KEY_ID && env.CF_TURN_TOKEN), gb: +(u.turn / 1e9).toFixed(3), mb: +(u.turn / 1e6).toFixed(2), cap: turnCap(env) / 1e9 } });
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
  const mm = /^\/room\/([a-z0-9]{10})\/(info|ws|book|end|av|glink)$/.exec(p); if (!mm) return J({ ok: false, code: 'path' }, 404);
  const room = env.NC_ROOM.get(env.NC_ROOM.idFromName(mm[1])), fwd = new URL('https://nc/' + mm[2]); fwd.search = url.search;
  return room.fetch(new Request(fwd, { method: req.method, headers: Object.assign({}, H, rh(req)), body: req.method === 'PUT' || req.method === 'POST' ? req.body : undefined }));
}

// ---------- 2.63 واجهة الضيوف العامة (من غير جلسة): بيانات الغرفة من رابط الضيوف، والتحقق قبل الكوكي
export async function ncGuestInfo(env, r, g) {
  if (!env.NC_ROOM || !/^[a-z0-9]{10}$/.test(r || '') || !/^g[a-z0-9]{15}$/.test(g || '')) return { ok: false, code: 'glink', error: 'الرابط ناقص أو مش صحيح' };
  const room = env.NC_ROOM.get(env.NC_ROOM.idFromName(r)); return (await room.fetch('https://nc/ginfo?g=' + g)).json();
}
export const ncClean = clean;
function rh(req) { const o = {}; for (const k of ['upgrade', 'range', 'if-range']) { const v = req.headers.get(k); if (v) o[k] = v; } return o; }   // رؤوس بتعدّي للغرفة
