// ================= خادم إدارة «زنها» (zenha-admin) — المرحلة 1 (0.95)
// الحماية طبقتان:
//   1) Cloudflare Access أمام العنوان كله: لا يصل الطلب إلا ومعه Cf-Access-Jwt-Assertion موقَّع من فريقك. نتحقق من التوقيع (RS256)
//      والجمهور (ACCESS_AUD) والانتهاء بأنفسنا، فلو أُوقف Access خطأً لا يُفتح شيء.
//   2) قائمة الأعضاء هنا: البريد وحده لا يكفي، يجب أن يكون عضواً مفعّلاً، والصلاحيات تُفرض على الخادم لا في الواجهة فقط.
// البيانات: الواجهة تشفّر كل شيء قبل الإرسال (مفتاح التوقيع والأخصائيون والعملاء)، فالخادم يخزّن صناديق مشفّرة مع رقم إصدار لكل مفتاح
// (تحكّم تفاؤلي بالتزامن: الكتابة على إصدار قديم تُرفض 409 بدل أن تمحو تعديل غيرك). كل كتابة في سجل التدقيق، ونسخة احتياطية يومية.
// الإعداد (متغيرات Worker): ACCESS_TEAM = اسم الفريق (xxx في xxx.cloudflareaccess.com)، ACCESS_AUD = رمز الجمهور لتطبيق Access،
// OWNER_EMAIL = بريد المالك الأول (يُضاف تلقائياً مالكاً ولا يمكن حذفه أو تخفيضه). D1 باسم DB.
const VER = '0.9';
import { billSweep, billingApi } from './billing.mjs';      // 2.80 اشتراكات «زنها Pro» (المرحلة 1)
export const PERMS = ['users', 'lic', 'settings', 'publish', 'clients', 'audit', 'billing'];   // الأخصائيون والأجهزة | إصدار الرخص والأكواد | الإعدادات الرئيسية | النشر | العملاء والخطط | سجل التدقيق
const KEY_PERM = { users: 'users', keys: 'lic', lic: 'lic', settings: 'settings', site: 'publish', clients: 'clients' };   // بادئة المفتاح ← الصلاحية المطلوبة
const LIM = { box: 4 * 1024 * 1024, keyLen: 80, members: 50, auditPage: 100, backups: 30, skew: 60, hist: 20, r2daily: 35, r2manual: 50, r2monthly: 13 };
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS members (email TEXT PRIMARY KEY, role TEXT NOT NULL, perms TEXT NOT NULL, added_by TEXT, created INTEGER, disabled INTEGER DEFAULT 0, last_seen INTEGER)',
  'CREATE TABLE IF NOT EXISTS store (k TEXT PRIMARY KEY, v TEXT NOT NULL, ver INTEGER NOT NULL, updated INTEGER, updated_by TEXT)',
  'CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, email TEXT, action TEXT, detail TEXT)',
  'CREATE TABLE IF NOT EXISTS backups (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, data TEXT)',
  'CREATE INDEX IF NOT EXISTS audit_ts ON audit (ts)',
  // 0.2: سجل إصدارات كل مفتاح (آخر 20) للتراجع عن تعديل واحد خاطئ دون استرجاع كامل
  'CREATE TABLE IF NOT EXISTS store_hist (id INTEGER PRIMARY KEY AUTOINCREMENT, k TEXT NOT NULL, ver INTEGER, v TEXT NOT NULL, ts INTEGER, by TEXT)',
  'CREATE INDEX IF NOT EXISTS store_hist_k ON store_hist (k, id)',
  // 0.96: الأخصائيون بالبريد. lic = رخصة موقّعة بمفتاح المدير في متصفحه (الخادم لا يوقّع ولا يملك المفتاح)، يتحقق منها «زنها Pro» والمحطة بالمفتاح العام
  'CREATE TABLE IF NOT EXISTS specialists (email TEXT PRIMARY KEY, name TEXT, exp INTEGER, status TEXT, lic TEXT, created INTEGER, updated INTEGER, updated_by TEXT, last_seen INTEGER, note TEXT, devmax INTEGER DEFAULT 2)',
  'CREATE TABLE IF NOT EXISTS nc_reviewers(email TEXT PRIMARY KEY,level INTEGER NOT NULL CHECK(level IN (0,1,2)),changed INTEGER NOT NULL,actor TEXT NOT NULL)',
  "CREATE TRIGGER IF NOT EXISTS nc_reviewer_removed AFTER DELETE ON specialists BEGIN UPDATE nc_reviewers SET level=0, changed=unixepoch(), actor='system' WHERE email=OLD.email; END",
  // أجهزة كل أخصائي (يسجّلها موقع الأخصائيين عند الدخول؛ الحد devmax يحدده المدير، 0 = بلا حد)
  'CREATE TABLE IF NOT EXISTS spdevices (email TEXT NOT NULL, dev TEXT NOT NULL, label TEXT, first INTEGER, last INTEGER, PRIMARY KEY (email, dev))'
];
const MIGRATE = ['ALTER TABLE specialists ADD COLUMN devmax INTEGER DEFAULT 2', 'ALTER TABLE specialists ADD COLUMN wa TEXT', 'ALTER TABLE specialists ADD COLUMN prof TEXT'];      // prof: ملف الأخصائي أول دخول (2.35)      // wa: واتساب الأخصائي (1.88)   // لقواعد أُنشئت قبل العمود؛ الخطأ «موجود» يُتجاهل
const now = () => Math.floor(Date.now() / 1000);
const normWa = (v) => { let t = String(v || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\-().]/g, ''); if (t.startsWith('00')) t = '+' + t.slice(2); return /^\+[1-9]\d{7,14}$/.test(t) ? t : ''; };      // 0.4: نفس توحيد موقع الأخصائيين
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const err = (s, code, msg) => json({ ok: false, code, error: msg }, s);
const one = (db, q, ...a) => db.prepare(q).bind(...a).first();
const all = async (db, q, ...a) => (await db.prepare(q).bind(...a).all()).results || [];
const run = (db, q, ...a) => db.prepare(q).bind(...a).run();
const normEmail = (e) => String(e || '').trim().toLowerCase();
const emailOk = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/.test(e);
let ready = null;
async function init(db, env) {
  if (!ready) ready = (async () => { for (const q of SCHEMA) await run(db, q); for (const q of MIGRATE) await run(db, q).catch(() => { }); })().catch((e) => { ready = null; throw e; });
  await ready;
  const owner = normEmail(env.OWNER_EMAIL);
  if (owner && emailOk(owner)) { const m = await one(db, 'SELECT email, role, disabled FROM members WHERE email = ?', owner); if (!m) await run(db, 'INSERT INTO members (email, role, perms, added_by, created) VALUES (?, ?, ?, ?, ?)', owner, 'owner', JSON.stringify(PERMS), 'system', now()); else if (m.role !== 'owner' || m.disabled) await run(db, "UPDATE members SET role = 'owner', disabled = 0 WHERE email = ?", owner); }
}
// ---------- التحقق من رمز Cloudflare Access (JWT RS256 من https://<team>.cloudflareaccess.com/cdn-cgi/access/certs)
const b64uDec = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
let certs = { at: 0, keys: null }, verifierOverride = null;
async function accessKeys(team) {
  if (certs.keys && Date.now() - certs.at < 3600e3) return certs.keys;
  const r = await fetch('https://' + team + '.cloudflareaccess.com/cdn-cgi/access/certs'); if (!r.ok) throw new Error('certs');
  const j = await r.json(), keys = {};
  for (const k of j.keys || []) keys[k.kid] = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  certs = { at: Date.now(), keys }; return keys;
}
async function verifyAccess(req, env) {
  if (verifierOverride) return verifierOverride(req, env);
  const tok = req.headers.get('cf-access-jwt-assertion'); if (!tok || !env.ACCESS_TEAM || !env.ACCESS_AUD) return null;
  const p = tok.split('.'); if (p.length !== 3) return null;
  let h, c; try { h = JSON.parse(new TextDecoder().decode(b64uDec(p[0]))); c = JSON.parse(new TextDecoder().decode(b64uDec(p[1]))); } catch (e) { return null; }
  if (h.alg !== 'RS256') return null; const keys = await accessKeys(env.ACCESS_TEAM).catch(() => null); const key = keys && keys[h.kid]; if (!key) return null;
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uDec(p[2]), new TextEncoder().encode(p[0] + '.' + p[1])); if (!ok) return null;
  const aud = Array.isArray(c.aud) ? c.aud : [c.aud]; if (aud.indexOf(env.ACCESS_AUD) < 0) return null;
  const t = now(); if (!c.exp || c.exp < t - LIM.skew || (c.nbf && c.nbf > t + LIM.skew)) return null;
  if (c.iss && c.iss !== 'https://' + env.ACCESS_TEAM + '.cloudflareaccess.com') return null;
  const email = normEmail(c.email); return emailOk(email) ? { email } : null;
}
// ---------- الصلاحيات
const memberOut = (m) => ({ email: m.email, role: m.role, perms: JSON.parse(m.perms || '[]'), added_by: m.added_by, created: m.created, disabled: !!m.disabled, last_seen: m.last_seen });
const can = (m, perm) => m.role === 'owner' || m.role === 'admin' || JSON.parse(m.perms || '[]').indexOf(perm) >= 0;
const permOfKey = (k) => KEY_PERM[String(k).split(':')[0]] || null;
async function audit(db, email, action, detail) { await run(db, 'INSERT INTO audit (ts, email, action, detail) VALUES (?, ?, ?, ?)', now(), email, action, String(detail || '').slice(0, 500)); }
// ---------- 0.5 الموارد والحدود: أرقام المحطة (وصلة داخلية RELAY + ADMIN_STATS_KEY) + حجم قاعدة الإدارة ونسخ R2 + طلبات Cloudflare اليومية (اختياري CF_ANALYTICS_TOKEN)
const LIMITS = { free: { d1db: 500 * 1048576, d1all: 5 * 1073741824, r2: 10 * 1073741824, req: 100000 }, paid: { d1db: 10 * 1073741824, d1all: 250 * 1073741824, r2: 10 * 1073741824, req: 10000000 / 30 } };
let rsCache = { at: 0, v: null };
async function relayStats(env) {
  if (!env.RELAY || !env.ADMIN_STATS_KEY) return null; if (rsCache.v && Date.now() - rsCache.at < 60e3) return rsCache.v;
  try { const r = await env.RELAY.fetch('https://relay.internal/v1/admin/stats', { headers: { 'x-admin-key': env.ADMIN_STATS_KEY } }); if (!r.ok) return null; rsCache = { at: Date.now(), v: await r.json() }; return rsCache.v; } catch (e) { return null; }
}
async function cfRequests(env) {
  if (!env.CF_ANALYTICS_TOKEN || !env.CF_ACCOUNT_ID) return null; const d = new Date().toISOString().slice(0, 10);
  try {
    const r = await fetch('https://api.cloudflare.com/client/v4/graphql', { method: 'POST', headers: { authorization: 'Bearer ' + env.CF_ANALYTICS_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ query: 'query($a:String!,$d:Date!){viewer{accounts(filter:{accountTag:$a}){workersInvocationsAdaptive(limit:100,filter:{date:$d}){sum{requests}dimensions{scriptName}}}}}', variables: { a: env.CF_ACCOUNT_ID, d } }) });
    const j = await r.json(), rows = (((((j.data || {}).viewer || {}).accounts || [])[0] || {}).workersInvocationsAdaptive) || []; const by = {}; rows.forEach((x) => { by[x.dimensions.scriptName] = (by[x.dimensions.scriptName] || 0) + x.sum.requests; });
    return { total: Object.values(by).reduce((a, b) => a + b, 0), by };
  } catch (e) { return null; }
}
const AI_L = { '': 'تحليل الطعام والصور', m: 'وجبة بالذكاء الاصطناعي', pl: 'المخطِّط الذكي', r: 'الوصفات', md: 'قراءة علب الأدوية', mi: 'معلومات الأدوية', fl: 'استيراد المكوّنات', i: 'صور الطعام', img: 'صور الوصفات (للمحطة كلها)', demo: 'التجربة المجانية للعملاء' };
async function resources(env, db) {
  const plan = env.CF_PLAN === 'paid' ? 'paid' : 'free', L = LIMITS[plan], rs = await relayStats(env), cf = await cfRequests(env);
  let adb = 0; try { const r = await db.prepare('SELECT 1').run(); adb = (r.meta && (r.meta.size_after || r.meta.db_size)) || 0; } catch (e) { }
  let bk = 0; if (env.BK) { for (const pre of ['daily/', 'monthly/', 'manual/']) { try { const l = await env.BK.list({ prefix: pre, limit: 1000 }); (l.objects || []).forEach((o) => { bk += o.size || 0; }); } catch (e) { } } }
  const relayDb = rs ? rs.db.size || Object.values(rs.storage).reduce((a, b) => a + b, 0) : 0, alerts = [], add = (key, used, cap, title, unit) => { if (!cap) return; const pct = Math.round(used / cap * 100); if (pct >= 70) alerts.push({ key, level: pct >= 90 ? 'crit' : 'warn', pct, title, used, cap, unit }); return pct; };
  const meters = [
    { key: 'relaydb', title: 'قاعدة المحطة (الرسائل والخزنات والعملاء)', used: relayDb, cap: L.d1db, unit: 'b', known: !!rs },
    { key: 'admindb', title: 'قاعدة الإدارة', used: adb, cap: L.d1db, unit: 'b', known: true },
    { key: 'd1all', title: 'كل قواعد البيانات معاً', used: relayDb + adb, cap: L.d1all, unit: 'b', known: !!rs },
    { key: 'r2', title: 'مخزن الملفات R2 (النسخ الاحتياطية + الصور)', used: bk + (rs ? rs.storage.mediaR2 : 0), cap: L.r2, unit: 'b', known: true },
    { key: 'req', title: 'طلبات الخادم اليوم (كل الخدمات)', used: cf ? cf.total : 0, cap: Math.round(L.req), unit: 'n', known: !!cf }
  ];
  meters.forEach((m) => { if (m.known) m.pct = add(m.key, m.used, m.cap, m.title, m.unit); });
  const ai = rs ? Object.keys(rs.ai).map((k) => { const a = rs.ai[k], glob = k === 'img' || k === 'demo', pct = glob ? Math.round(a.used / a.cap * 100) : a.maxPct; if (pct >= 70) alerts.push({ key: 'ai.' + k, level: pct >= 90 ? 'crit' : 'warn', pct, title: AI_L[k] || k, glob, top: a.top || '', unit: 'ai' }); return { key: k, title: AI_L[k] || k, used: a.used, cap: a.cap, glob, maxPct: pct, top: a.top || '' }; }) : null;
  return { plan, limits: L, meters, ai, storage: rs ? Object.assign({ backups: bk, admin: adb }, rs.storage) : { backups: bk, admin: adb }, relay: rs ? { ver: rs.ver, linkedTotal: rs.linkedTotal, dietitians: rs.dietitians } : null, aiAll: rs && rs.aiAll ? rs.aiAll : null, requests: cf, alerts: alerts.sort((a, b) => b.pct - a.pct) };
}
async function api(req, env, url) {
  const db = env.DB; await init(db, env);
  const who = await verifyAccess(req, env); if (!who) return err(401, 'access', 'الدخول عبر Cloudflare Access مطلوب');
  const me = await one(db, 'SELECT * FROM members WHERE email = ?', who.email);
  if (!me || me.disabled) return err(403, 'member', 'هذا البريد ليس عضواً مفعّلاً في إدارة «زنها». اطلب من المالك إضافتك.');
  await run(db, 'UPDATE members SET last_seen = ? WHERE email = ?', now(), me.email);
  const p = url.pathname, method = req.method;
  let J = {}; if (method === 'POST' || method === 'PUT') { const t = await req.text(); if (t.length > LIM.box + 4096) return err(413, 'big', 'الطلب أكبر من المسموح'); try { J = t ? JSON.parse(t) : {}; } catch (e) { return err(400, 'json', 'صيغة غير صالحة'); } }
  if (p === '/api/grams-foods') {
    if (!['owner','admin'].includes(me.role)) return err(403,'role','للمالك والمدير فقط');
    if (method === 'GET') return json({ok:true,rows:await all(db,'SELECT * FROM grams_foods ORDER BY ts DESC,id')});
    if(method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('content-type')?.split(';')[0]!=='application/json')return err(403,'request','استخدم لوحة الإدارة');
    if(!J||!['save','approve','retire'].includes(J.action))return err(400,'action','عملية غير متاحة');
    const old=J.id?await one(db,'SELECT * FROM grams_foods WHERE id=?',String(J.id)):null;
    if(J.id&&(!old||old.rev!==J.rev))return err(409,'stale','حدّث القائمة قبل التعديل');
    const draft=J.action==='save', status=draft?'draft':J.action==='approve'?'active':'off';
    if((!draft&&!old)||(old&&old.status!==(status==='off'?'active':'draft')))return err(409,'state','النسخة المعتمدة ثابتة. أنشئ إصدارًا جديدًا');
    if(status==='active'&&(me.role!=='owner'||J.checked!==true))return err(403,'review','اعتماد المالك بعد مراجعة المصدر مطلوب');
    const id=old?.id||'Z'+crypto.randomUUID(), stamp=now();
    let payload=old?.payload,name=old?.name;
    if(draft){
      const f=J.food, valid=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[<>"'\\\u0000-\u001f]/.test(s);
      if(!f||!valid(f.n,100)||!/[\u0621-\u064a]/.test(f.n)||!valid(f.g,40)||!valid(f.st,60)||!valid(f.source,250)||!valid(f.allergy,200))return err(400,'details','أكمل الاسم العربي والمجموعة والحالة والمصدر ومسببات الحساسية');
      if(!['بروتين','ألبان','بقوليات','نشويات وحبوب','دهون ومكسرات','فواكه وسكريات','خضروات','مشروبات'].includes(f.g))return err(400,'group','مجموعة غير صالحة');
      if(!['k','p','c','f','fi','na'].every(k=>Number.isFinite(f[k])&&f[k]>=0&&f[k]<=({k:950,na:100000}[k]||100))||f.p+f.c+f.f>101||Math.abs(4*(f.p+f.c)+9*f.f-f.k)>Math.max(35,f.k*.16))return err(400,'nutrition','راجع قيم كل 100 جم ومجموع الطاقة');
      if((f.unit||f.grams)&&(!valid(f.unit,40)||!Number.isFinite(f.grams)||f.grams<=0||f.grams>2000))return err(400,'unit','راجع وزن الوحدة');
      name=f.n.trim();payload=JSON.stringify({id,n:name,g:f.g,st:f.st,k:f.k,p:f.p,c:f.c,f:f.f,fi:f.fi,na:f.na,source:f.source,allergy:f.allergy,unit:f.unit||'',grams:f.grams||0,role:'x',meals:[]});
    }
    const write=db.prepare('INSERT INTO grams_foods(id,name,payload,status,rev,actor,ts) VALUES (?,?,?,?,1,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,payload=excluded.payload,status=excluded.status,rev=rev+1,actor=excluded.actor,ts=excluded.ts WHERE grams_foods.rev=?').bind(id,name,payload,status,me.email,stamp,old?.rev||0);
    try {
      const [r]=await db.batch([write,db.prepare('INSERT INTO audit(ts,email,action,detail) SELECT ?,?,?,? WHERE changes()=1').bind(stamp,me.email,'grams.'+J.action,id+' '+name)]);
      return (r.meta?.changes??r.changes)?json({ok:true,id}):err(409,'race','تغير السجل، حدّثه');
    } catch(e){if(/unique/i.test(String(e)))return err(409,'duplicate','يوجد اسم معتمد مطابق');throw e;}
  }
  if (p === '/api/coffee-reviewers') {
    if (!['owner','admin'].includes(me.role)) return err(403,'perm','للمالك والمدير فقط');
    if (method === 'GET') {
      const people = await all(db, `SELECT s.name,s.email,coalesce(r.level,0) AS level,r.changed,
        CASE WHEN s.lic<>'' AND s.status<>'off' AND (coalesce(s.exp,0)=0 OR s.exp>=?) THEN 1 ELSE 0 END AS eligible
        FROM specialists s LEFT JOIN nc_reviewers r ON s.email=r.email
        ORDER BY level DESC,s.name,s.email`, now());
      const pending = await one(db, `SELECT (SELECT count(*) FROM nc_library WHERE state='pending') AS books,
        (SELECT count(*) FROM nc_coffee_posts WHERE status='pending') AS posts`);
      return json({ok:true,people,pending});
    }
    if (method !== 'POST') return err(405,'method','طلب غير مدعوم');
    if (req.headers.get('origin') !== url.origin || req.headers.get('content-type')?.split(';')[0] !== 'application/json')
      return err(403,'origin','الطلب من لوحة الإدارة فقط');
    const email = normEmail(J?.email), level = J?.level;
    if (!emailOk(email) || ![0,1,2].includes(level)) return err(400,'invalid','تحقق من الحساب والصلاحية');
    const ts = now();
    // Eligibility and previous role are checked in the same write. Only successful edits enter the audit.
    const [result] = await db.batch([
      db.prepare(`INSERT INTO nc_reviewers(email,level,changed,actor)
        SELECT s.email,?,?,? FROM specialists s LEFT JOIN nc_reviewers r ON s.email=r.email
        WHERE s.email=? AND coalesce(r.level,0)=? AND coalesce(r.level,0)<>?
        AND (?=0 OR (s.lic<>'' AND s.status<>'off' AND (coalesce(s.exp,0)=0 OR s.exp>=?)))
        ON CONFLICT(email) DO UPDATE SET level=excluded.level,changed=excluded.changed,actor=excluded.actor`)
        .bind(level,ts,me.email,email,J.previous ?? -1,level,level,ts),
      db.prepare("INSERT INTO audit(ts,email,action,detail) SELECT ?,?,?,? WHERE changes()=1")
        .bind(ts,me.email,['review.revoke','review.library','review.community'][level],email)
    ]);
    if (!(result.meta?.changes ?? result.changes)) return err(409,'changed','راجع صلاحية الحساب أو حدّث الصفحة لتظهر آخر التعديلات');
    return json({ok:true});
  }
  if (p === '/api/me') return json({ ok: true, me: memberOut(me), perms: PERMS, ver: VER });
  // ---- التخزين المشفّر: /api/store/<key>
  const sm = /^\/api\/store\/([A-Za-z0-9:_-]{1,80})$/.exec(p);
  if (p === '/api/store' && method === 'GET') {
    const rows = await all(db, 'SELECT k, ver, updated, updated_by FROM store ORDER BY k');
    return json({ ok: true, keys: rows.filter((r) => { const pm = permOfKey(r.k); return pm && can(me, pm); }) });
  }
  if (sm) {
    const k = sm[1], pm = permOfKey(k); if (!pm) return err(400, 'key', 'مفتاح غير معروف'); if (!can(me, pm)) return err(403, 'perm', 'لا تملك صلاحية «' + pm + '»');
    if (method === 'GET') { const r = await one(db, 'SELECT v, ver, updated, updated_by FROM store WHERE k = ?', k); return r ? json({ ok: true, k, v: JSON.parse(r.v), ver: r.ver, updated: r.updated, updated_by: r.updated_by }) : json({ ok: true, k, v: null, ver: 0 }); }
    if (method === 'PUT') {
      const v = J.v; if (!v || typeof v !== 'object' || v._e !== 1 || typeof v.ct !== 'string' || typeof v.iv !== 'string') return err(400, 'enc', 'يُقبل محتوى مشفّر فقط');
      const sv = JSON.stringify(v); if (sv.length > LIM.box) return err(413, 'big', 'البيانات أكبر من المسموح');
      const cur = await one(db, 'SELECT ver FROM store WHERE k = ?', k), base = +J.ver || 0;
      if ((cur ? cur.ver : 0) !== base) return err(409, 'stale', 'عدّل شخص آخر هذه البيانات قبلك. حدّث الصفحة ثم أعد المحاولة.');
      const nv = base + 1; if (cur) await histKeep(db, k);
      if (cur) await run(db, 'UPDATE store SET v = ?, ver = ?, updated = ?, updated_by = ? WHERE k = ? AND ver = ?', sv, nv, now(), me.email, k, base);
      else await run(db, 'INSERT INTO store (k, v, ver, updated, updated_by) VALUES (?, ?, ?, ?, ?)', k, sv, nv, now(), me.email);
      await audit(db, me.email, 'store.put', k + ' v' + nv); return json({ ok: true, ver: nv });
    }
    if (method === 'DELETE') { if (me.role !== 'owner') return err(403, 'perm', 'الحذف للمالك فقط'); await histKeep(db, k); await run(db, 'DELETE FROM store WHERE k = ?', k); await audit(db, me.email, 'store.del', k); return json({ ok: true }); }
    return err(405, 'method', 'طريقة غير مدعومة');
  }
  // ---- الأعضاء (المالك يضيف ويعدّل ويحذف؛ المدير يرى فقط)
  if (p === '/api/members' && method === 'GET') { if (me.role === 'member') return err(403, 'perm', 'للمالك والمدير فقط'); return json({ ok: true, members: (await all(db, 'SELECT * FROM members ORDER BY created')).map(memberOut) }); }
  if (p === '/api/members' && method === 'POST') {
    if (me.role !== 'owner') return err(403, 'perm', 'إضافة الأعضاء للمالك فقط');
    const email = normEmail(J.email); if (!emailOk(email)) return err(400, 'email', 'بريد غير صالح');
    const role = J.role === 'admin' ? 'admin' : 'member', perms = (Array.isArray(J.perms) ? J.perms : []).filter((x) => PERMS.indexOf(x) >= 0);
    if (email === normEmail(env.OWNER_EMAIL)) return err(400, 'owner', 'المالك الأول لا يُعدَّل من هنا');
    const n = await one(db, 'SELECT COUNT(*) AS n FROM members'); const ex = await one(db, 'SELECT email, role FROM members WHERE email = ?', email);
    if (!ex && n && n.n >= LIM.members) return err(429, 'many', 'عدد الأعضاء كبير');
    if (ex && ex.role === 'owner') return err(400, 'owner', 'لا يُعدَّل مالك من هنا');
    if (ex) await run(db, 'UPDATE members SET role = ?, perms = ?, disabled = ? WHERE email = ?', role, JSON.stringify(perms), J.disabled ? 1 : 0, email);
    else await run(db, 'INSERT INTO members (email, role, perms, added_by, created, disabled) VALUES (?, ?, ?, ?, ?, ?)', email, role, JSON.stringify(perms), me.email, now(), J.disabled ? 1 : 0);
    await audit(db, me.email, ex ? 'member.update' : 'member.add', email + ' ' + role + ' [' + perms.join(',') + ']' + (J.disabled ? ' disabled' : ''));
    return json({ ok: true, member: memberOut(await one(db, 'SELECT * FROM members WHERE email = ?', email)) });
  }
  const mm = /^\/api\/members\/(.+)$/.exec(p);
  if (mm && method === 'DELETE') {
    if (me.role !== 'owner') return err(403, 'perm', 'حذف الأعضاء للمالك فقط'); const email = normEmail(decodeURIComponent(mm[1]));
    const ex = await one(db, 'SELECT role FROM members WHERE email = ?', email); if (!ex) return err(404, 'none', 'عضو غير موجود'); if (ex.role === 'owner') return err(400, 'owner', 'لا يُحذف مالك');
    await run(db, 'DELETE FROM members WHERE email = ?', email); await audit(db, me.email, 'member.del', email); return json({ ok: true });
  }
  // ---- الأخصائيون بالبريد (صلاحية «users»): القائمة والإضافة/التعديل والحذف. الرخصة تأتي موقّعة من متصفح المدير
  if (p === '/api/specialists' && method === 'GET') { if (!can(me, 'users')) return err(403, 'perm', 'لا تملك صلاحية الأخصائيين'); const rows = await all(db, 'SELECT email, name, exp, status, created, updated, updated_by, last_seen, note, devmax, wa, prof FROM specialists ORDER BY created DESC'), devs = await all(db, 'SELECT email, dev, label, first, last FROM spdevices ORDER BY last DESC'); const rs = await relayStats(env), byEm = {}; ((rs && rs.dietitians) || []).forEach((d) => { if (d.em) byEm[d.em] = d; });
    rows.forEach((r) => { try { r.prof = r.prof ? JSON.parse(r.prof) : null; } catch (e) { r.prof = null; } });      // 2.35
    rows.forEach((r) => { r.devices = devs.filter((d) => d.email === r.email).map((d) => ({ dev: d.dev, label: d.label, first: d.first, last: d.last })); const x = byEm[r.email]; r.clients = x ? { total: x.cnt, active: x.act, linked: x.linked, at: x.rep } : null; }); return json({ ok: true, specialists: rows, relayOk: !!rs }); }
  if (p === '/api/specialists' && method === 'POST') {
    if (!can(me, 'users')) return err(403, 'perm', 'لا تملك صلاحية الأخصائيين'); if (J.lic && !can(me, 'lic')) return err(403, 'perm', 'إصدار الرخص يحتاج صلاحية «lic»');
    const email = normEmail(J.email); if (!emailOk(email)) return err(400, 'email', 'بريد غير صالح'); const name = String(J.name || '').trim().slice(0, 60); if (!name) return err(400, 'name', 'اكتب اسم الأخصائي');
    const status = J.status === 'off' ? 'off' : 'active', exp = Math.max(0, parseInt(J.exp || '0', 10) || 0), lic = J.lic == null ? null : String(J.lic), devmax = J.devmax == null ? 2 : Math.max(0, Math.min(50, parseInt(J.devmax, 10) || 0));
    if (lic !== null && (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(lic) || lic.length > 4000)) return err(400, 'lic', 'رخصة غير صالحة');
    const status2 = J.status === 'off' ? 'off' : J.status === 'trial' ? 'trial' : 'active', wa = J.wa === undefined ? undefined : J.wa === '' ? '' : normWa(J.wa); if (J.wa && !wa) return err(400, 'wa', 'رقم واتساب غير صالح (اكتبه بمفتاح الدولة)');
    const ex = await one(db, 'SELECT email FROM specialists WHERE email = ?', email); const n = await one(db, 'SELECT COUNT(*) AS n FROM specialists'); if (!ex && n && n.n >= 2000) return err(429, 'many', 'عدد كبير');
    if (ex) await run(db, 'UPDATE specialists SET name = ?, exp = ?, status = ?, lic = COALESCE(?, lic), updated = ?, updated_by = ?, note = ?, devmax = ? WHERE email = ?', name, exp, status2, lic, now(), me.email, String(J.note || '').slice(0, 200), devmax, email);
    else await run(db, 'INSERT INTO specialists (email, name, exp, status, lic, created, updated, updated_by, note, devmax) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', email, name, exp, status2, lic, now(), now(), me.email, String(J.note || '').slice(0, 200), devmax);
    if (wa !== undefined) await run(db, 'UPDATE specialists SET wa = ? WHERE email = ?', wa || null, email);      // 0.4
    await audit(db, me.email, ex ? 'spec.update' : 'spec.add', email + ' ' + status2 + (exp ? ' حتى ' + new Date(exp * 1000).toISOString().slice(0, 10) : '') + (lic ? ' +رخصة' : '') + ' أجهزة:' + (devmax || '∞'));
    return json({ ok: true });
  }
  const sdm = /^\/api\/specialists\/([^/]+)\/devices\/([A-Za-z0-9_-]{1,64})$/.exec(p);
  if (sdm && method === 'DELETE') { if (!can(me, 'users')) return err(403, 'perm', 'لا تملك صلاحية الأخصائيين'); const email = normEmail(decodeURIComponent(sdm[1])); await run(db, 'DELETE FROM spdevices WHERE email = ? AND dev = ?', email, sdm[2]); await audit(db, me.email, 'spec.devfree', email + ' ' + sdm[2]); return json({ ok: true }); }
  const spm = /^\/api\/specialists\/(.+)$/.exec(p);
  if (spm && method === 'DELETE') { if (!can(me, 'users')) return err(403, 'perm', 'لا تملك صلاحية الأخصائيين'); const email = normEmail(decodeURIComponent(spm[1])); await run(db, 'DELETE FROM specialists WHERE email = ?', email); await run(db, 'DELETE FROM spdevices WHERE email = ?', email); await audit(db, me.email, 'spec.del', email); return json({ ok: true }); }
  if (p === '/api/zusers' && method === 'GET') {      // 1.92 مستخدمو تطبيق «زنها»: أعداد وأسماء وآخر ظهور وتابع لأي أخصائي
    if (!can(me, 'users')) return err(403, 'perm', 'لا تملك صلاحية الأخصائيين'); const rs = await relayStats(env); if (!rs || !rs.zusers) return json({ ok: true, linked: false });
    const sp = {}; (await all(db, 'SELECT email, name FROM specialists')).forEach((r) => { sp[r.email] = r.name; }); const nm = (x) => sp[x] || x || 'أخصائي غير معروف';
    return json({ ok: true, linked: true, counts: rs.zusers.counts, bySpec: rs.zusers.bySpec.map((z) => Object.assign({}, z, { spec: nm(z.em || z.name) })), list: rs.zusers.list.map((u) => Object.assign({}, u, { spec: nm(u.spec) })) });
  }
  if (p === '/api/aicap' && method === 'POST') {      // 2.41 السقف اليومي الإجمالي للذكاء الاصطناعي (صلاحية الإعدادات) ← المحطة عبر الوصلة الداخلية
    if (!can(me, 'settings')) return err(403, 'perm', 'تعديل السقف يحتاج صلاحية الإعدادات'); if (!env.RELAY || !env.ADMIN_STATS_KEY) return err(503, 'relay', 'وصلة المحطة غير مربوطة');
    const cap = parseInt(J.cap, 10), pri = parseInt(J.pri, 10); if (!(cap >= 0 && cap <= 1000000) || !(pri >= 10 && pri <= 100)) return err(400, 'cap', 'السقف من 0 لمليون، والأولوية من 10 لـ100٪');
    const r = await env.RELAY.fetch('https://relay.internal/v1/admin/aicap', { method: 'POST', headers: { 'x-admin-key': env.ADMIN_STATS_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ cap, pri }) }); if (!r.ok) return err(502, 'relay', 'المحطة رفضت التعديل');
    rsCache = {}; await audit(db, me.email, 'aicap', cap + ' / ' + pri + '%'); return json({ ok: true, cap, pri });
  }
  if (p === '/api/resources' && method === 'GET') { if (!can(me, 'users')) return err(403, 'perm', 'لا تملك صلاحية الأخصائيين'); return json(Object.assign({ ok: true }, await resources(env, db))); }
  // ---- 0.3 لوحة المالك: «نظرة عامة» بأرقام حقيقية من الأخصائيين والنسخ (أرقام مجمّعة؛ لا بيانات عملاء)
  if (p === '/api/overview' && method === 'GET') {
    if (!can(me, 'users')) return err(403, 'perm', 'لا تملك صلاحية الأخصائيين'); const t = now(), rows = await all(db, 'SELECT email, name, exp, status, created, last_seen, wa, updated_by FROM specialists');
    const isExp = (r) => r.exp && r.exp < t, st = (r) => r.status === 'off' ? 'off' : isExp(r) ? (r.status === 'trial' ? 'trial_ended' : 'expired') : r.status === 'trial' ? 'trial' : 'active';
    const cnt = { total: rows.length, trial: 0, trial_ended: 0, active: 0, expired: 0, off: 0, wa: 0, seen7: 0 }; rows.forEach((r) => { cnt[st(r)]++; if (r.wa) cnt.wa++; if (r.last_seen && r.last_seen > t - 7 * 86400) cnt.seen7++; });
    const soon = rows.filter((r) => st(r) !== 'off' && r.exp && r.exp >= t && r.exp < t + 7 * 86400).sort((a, b) => a.exp - b.exp).map((r) => ({ email: r.email, name: r.name, exp: r.exp, status: st(r), wa: r.wa || '' }));
    const months = []; for (let i = 5; i >= 0; i--) { const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - i); const k = d.toISOString().slice(0, 7); months.push({ m: k, signups: rows.filter((r) => r.created && new Date(r.created * 1000).toISOString().slice(0, 7) === k).length, trials: rows.filter((r) => r.updated_by === 'google-trial' && r.created && new Date(r.created * 1000).toISOString().slice(0, 7) === k).length }); }
    const recent = rows.slice().sort((a, b) => (b.created || 0) - (a.created || 0)).slice(0, 8).map((r) => ({ email: r.email, name: r.name, status: st(r), exp: r.exp || 0, created: r.created || 0, last_seen: r.last_seen || 0, wa: r.wa || '' }));
    const bk = await one(db, 'SELECT id, ts FROM backups ORDER BY id DESC LIMIT 1'), fail = await one(db, "SELECT ts, detail FROM audit WHERE action = 'backup' ORDER BY id DESC LIMIT 1");
    const R = await resources(env, db).catch(() => null), byEm = {}; ((R && R.relay && R.relay.dietitians) || []).forEach((d) => { if (d.em) byEm[d.em] = d; });
    const cl = { total: 0, active: 0, reported: 0, linked: R && R.relay ? R.relay.linkedTotal : null }; rows.forEach((r) => { const d = byEm[r.email]; if (d && d.cnt != null) { cl.total += d.cnt; cl.active += d.act || 0; cl.reported++; } });
    return json({ ok: true, at: t, counts: cnt, clients: cl, alerts: R ? R.alerts : [], relayOk: !!(R && R.relay), soon, months, recent, backup: { last: bk ? bk.ts : 0, id: bk ? bk.id : 0, offsite: !!env.BK, lastDetail: fail ? fail.detail : '' }, ver: VER, role: me.role });
  }
  if (p.startsWith('/api/billing/')) return billingApi({ db, env, me, p, method, J, url, json, err, audit, can });      // 2.80
  // ---- سجل التدقيق والنسخ الاحتياطية
  if (p === '/api/audit' && method === 'GET') {
    if (!can(me, 'audit')) return err(403, 'perm', 'لا تملك صلاحية سجل التدقيق'); const before = parseInt(url.searchParams.get('before') || '0', 10) || 2e9;
    return json({ ok: true, rows: await all(db, 'SELECT id, ts, email, action, detail FROM audit WHERE id < ? ORDER BY id DESC LIMIT ?', before, LIM.auditPage) });
  }
  // ---- 0.2 الاسترجاع (للمالك فقط): نسخ داخل القاعدة + نسخ خارجها في R2 (BK)، تنزيل، استرجاع كامل بلقطة أمان قبله، وسجل إصدارات كل مفتاح
  if (p.startsWith('/api/backup') || p.startsWith('/api/restore') || p.startsWith('/api/store-hist')) { if (me.role !== 'owner') return err(403, 'perm', 'للمالك فقط'); }
  if (p === '/api/backups' && method === 'GET') {
    const d1b = await all(db, 'SELECT id, ts, LENGTH(data) AS size FROM backups ORDER BY id DESC'); let r2 = null;
    if (env.BK) { r2 = []; for (const pre of ['daily/', 'monthly/', 'manual/']) { const l = await env.BK.list({ prefix: pre, limit: 100 }); (l.objects || []).forEach((o) => r2.push({ key: o.key, size: o.size, ts: Math.floor(new Date(o.uploaded).getTime() / 1000) })); } r2.sort((a, b) => b.ts - a.ts); }
    return json({ ok: true, backups: d1b, r2, offsite: !!env.BK });
  }
  if (p === '/api/backup' && method === 'POST') { const r = await backup(db, env, 'manual'); await audit(db, me.email, 'backup', 'manual #' + r.id + (r.r2 ? ' +R2' : '')); return json({ ok: true, id: r.id, r2: r.r2 }); }
  const bdm = /^\/api\/backups\/(\d+)$/.exec(p);
  if (bdm && method === 'GET') { const r = await one(db, 'SELECT ts, data FROM backups WHERE id = ?', +bdm[1]); if (!r) return err(404, 'none', 'نسخة غير موجودة'); await audit(db, me.email, 'backup.download', '#' + bdm[1]); return dl(r.data, 'zenha_admin_backup_' + bdm[1] + '.json'); }
  if (p === '/api/backups/r2' && method === 'GET') {
    const key = String(url.searchParams.get('key') || ''); if (!env.BK || !/^(daily|monthly|manual)\/[0-9A-Za-z_.:-]{4,40}\.json$/.test(key)) return err(400, 'key', 'نسخة غير صالحة');
    const o = await env.BK.get(key); if (!o) return err(404, 'none', 'نسخة غير موجودة'); await audit(db, me.email, 'backup.download', key); return dl(await o.text(), 'zenha_admin_' + key.replace(/\//g, '_'));
  }
  if (p === '/api/restore' && method === 'POST') {
    if (J.confirm !== 'استرجاع') return err(400, 'confirm', 'اكتب «استرجاع» للتأكيد');
    let raw = null, src = '';
    if (J.id) { const r = await one(db, 'SELECT data FROM backups WHERE id = ?', +J.id); raw = r && r.data; src = '#' + J.id; }
    else if (J.key && env.BK && /^(daily|monthly|manual)\/[0-9A-Za-z_.:-]{4,40}\.json$/.test(String(J.key))) { const o = await env.BK.get(String(J.key)); raw = o && await o.text(); src = String(J.key); }
    else if (J.data && typeof J.data === 'object') { raw = JSON.stringify(J.data); src = 'file'; }
    if (!raw) return err(404, 'none', 'نسخة غير موجودة'); let snap; try { snap = JSON.parse(raw); } catch (e) { return err(400, 'bad', 'ملف تالف'); }
    if (!snap || !Array.isArray(snap.store) || !Array.isArray(snap.members)) return err(400, 'bad', 'ليست نسخة إدارة زنها');
    if (snap.store.some((r) => { try { const v = JSON.parse(r.v); return !v || v._e !== 1; } catch (e) { return true; } })) return err(400, 'enc', 'النسخة فيها محتوى غير مشفّر');
    const safety = await backup(db, env, 'pre-restore'); const st = [];
    for (const r of await all(db, 'SELECT k FROM store')) st.push(db.prepare('INSERT INTO store_hist (k, ver, v, ts, by) SELECT k, ver, v, ?, ? FROM store WHERE k = ?').bind(now(), me.email, r.k));
    st.push(db.prepare('DELETE FROM store'));
    snap.store.forEach((r) => st.push(db.prepare('INSERT INTO store (k, v, ver, updated, updated_by) VALUES (?, ?, ?, ?, ?)').bind(String(r.k), String(r.v), (+r.ver || 0) + 1000, now(), me.email)));     // +1000: كل متصفح مفتوح على إصدار قديم يُرفض 409 فيعيد التحميل بدل أن يكتب فوق المسترجَع
    st.push(db.prepare("DELETE FROM members WHERE role != 'owner'"));
    snap.members.filter((m) => m && m.role !== 'owner' && emailOk(normEmail(m.email))).forEach((m) => st.push(db.prepare('INSERT OR IGNORE INTO members (email, role, perms, added_by, created, disabled) VALUES (?, ?, ?, ?, ?, ?)').bind(normEmail(m.email), m.role === 'admin' ? 'admin' : 'member', typeof m.perms === 'string' ? m.perms : JSON.stringify(m.perms || []), m.added_by || 'restore', m.created || now(), m.disabled ? 1 : 0)));
    if (Array.isArray(snap.specialists)) { st.push(db.prepare('DELETE FROM specialists')); snap.specialists.forEach((r) => st.push(db.prepare('INSERT INTO specialists (email, name, exp, status, lic, created, updated, updated_by, last_seen, note, devmax, wa, prof) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(normEmail(r.email), r.name || '', r.exp || 0, r.status || 'active', r.lic || null, r.created || now(), now(), me.email, r.last_seen || null, r.note || '', r.devmax == null ? 2 : r.devmax, r.wa || null, typeof r.prof === 'string' ? r.prof : r.prof ? JSON.stringify(r.prof) : null))); }
    await db.batch(st); await audit(db, me.email, 'restore', src + ' (لقطة الأمان قبله #' + safety.id + ')');
    return json({ ok: true, safety: safety.id, store: snap.store.length, specialists: (snap.specialists || []).length });
  }
  const shm = /^\/api\/store-hist\/([a-z]+:[a-z0-9_-]+|[a-z]+)$/.exec(p);
  if (shm && method === 'GET') return json({ ok: true, rows: await all(db, 'SELECT id, k, ver, ts, by, LENGTH(v) AS size FROM store_hist WHERE k = ? ORDER BY id DESC', shm[1]) });
  const srm = /^\/api\/store-hist\/(\d+)\/restore$/.exec(p);
  if (srm && method === 'POST') {
    const h = await one(db, 'SELECT k, ver, v FROM store_hist WHERE id = ?', +srm[1]); if (!h) return err(404, 'none', 'إصدار غير موجود');
    const cur = await one(db, 'SELECT ver FROM store WHERE k = ?', h.k); if (cur) await histKeep(db, h.k); const nv = (cur ? cur.ver : 0) + 1;
    if (cur) await run(db, 'UPDATE store SET v = ?, ver = ?, updated = ?, updated_by = ? WHERE k = ?', h.v, nv, now(), me.email, h.k); else await run(db, 'INSERT INTO store (k, v, ver, updated, updated_by) VALUES (?, ?, ?, ?, ?)', h.k, h.v, nv, now(), me.email);
    await audit(db, me.email, 'store.undo', h.k + ' ← v' + h.ver + ' (الآن v' + nv + ')'); return json({ ok: true, ver: nv });
  }
  return err(404, 'route', 'مسار غير معروف');
}
// نسخة احتياطية: لقطة كاملة لجدول التخزين (صناديق مشفّرة أصلاً) والأعضاء، ويُحتفظ بآخر 30
async function histKeep(db, k) {     // يحفظ الإصدار الحالي في السجل قبل الكتابة فوقه، ويبقي آخر LIM.hist
  await run(db, 'INSERT INTO store_hist (k, ver, v, ts, by) SELECT k, ver, v, updated, updated_by FROM store WHERE k = ?', k);
  await run(db, 'DELETE FROM store_hist WHERE k = ? AND id NOT IN (SELECT id FROM store_hist WHERE k = ? ORDER BY id DESC LIMIT ?)', k, k, LIM.hist);
}
const dl = (body, name) => new Response(body, { headers: { 'content-type': 'application/json; charset=utf-8', 'content-disposition': 'attachment; filename="' + name + '"', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
async function sha256(t) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
// نسخة احتياطية: لقطة كاملة (التخزين المشفّر أصلاً، الأعضاء، الأخصائيون وأجهزتهم، آخر 500 من سجل التدقيق)
// تُحفظ في القاعدة (آخر 30) و— إن رُبط R2 باسم BK — خارجها: daily/التاريخ (35) وmonthly/الشهر (13) وmanual/الوقت (50)، مع بصمة SHA-256 للتحقق
async function backup(db, env, label) {
  const store = await all(db, 'SELECT k, v, ver, updated, updated_by FROM store'), members = await all(db, 'SELECT * FROM members'), specialists = await all(db, 'SELECT * FROM specialists');
  const spdevices = await all(db, 'SELECT * FROM spdevices'), auditTail = await all(db, 'SELECT * FROM audit ORDER BY id DESC LIMIT 500'), ts = now();
  const data = JSON.stringify({ v: 3, app: 'zenha-admin', ts, label: label || 'daily', store, members, specialists, spdevices, audit: auditTail });
  const r = await run(db, 'INSERT INTO backups (ts, data) VALUES (?, ?)', ts, data);
  await run(db, 'DELETE FROM backups WHERE id NOT IN (SELECT id FROM backups ORDER BY id DESC LIMIT ?)', LIM.backups);
  const id = r.meta && r.meta.last_row_id; let r2 = null;
  if (env && env.BK) {
    const d = new Date(ts * 1000).toISOString(), meta = { customMetadata: { sha256: await sha256(data), label: label || 'daily', d1: String(id) }, httpMetadata: { contentType: 'application/json' } };
    r2 = label === 'daily' ? 'daily/' + d.slice(0, 10) + '.json' : 'manual/' + d.slice(0, 19).replace(/:/g, '-') + '.json';
    await env.BK.put(r2, data, meta); if (label === 'daily') await env.BK.put('monthly/' + d.slice(0, 7) + '.json', data, meta);
    for (const [pre, keep] of [['daily/', LIM.r2daily], ['monthly/', LIM.r2monthly], ['manual/', LIM.r2manual]]) {
      const l = await env.BK.list({ prefix: pre, limit: 1000 }), old = (l.objects || []).map((o) => o.key).sort().reverse().slice(keep);
      for (const k of old) await env.BK.delete(k).catch(() => { });     // ما يحميه قفل الحاوية لا يُحذف قبل مدته، وهذا مقصود
    }
  }
  return { id, r2 };
}
const SETUP_HTML = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>إدارة زنها</title><style>body{font-family:system-ui,Tahoma,sans-serif;background:#0d1636;color:#f5f7ff;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px}main{max-width:560px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:20px;padding:24px;line-height:1.8}h1{margin:0 0 8px}code{background:rgba(255,255,255,.12);padding:2px 6px;border-radius:6px}</style><main><h1>إدارة «زنها»</h1><p id="s">جارٍ التحقق من الدخول…</p></main><script>fetch("/api/me").then(r=>r.json()).then(j=>{document.getElementById("s").textContent=j.ok?("مرحباً "+j.me.email+" — دورك: "+j.me.role+". واجهة الإدارة تصل في المرحلة 2."):j.error}).catch(()=>{document.getElementById("s").textContent="تعذّر الاتصال"})</script></html>';
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (!env.DB) return err(500, 'db', 'قاعدة البيانات غير مربوطة (DB)');
    if (url.pathname === '/health') return json({ ok: true, ver: VER, access: !!(env.ACCESS_TEAM && env.ACCESS_AUD), owner: !!env.OWNER_EMAIL, offsite: !!env.BK });
    if (url.pathname.startsWith('/api/')) { try { return await api(req, env, url); } catch (e) { return err(500, 'server', 'خطأ في الخادم'); } }
    if (env.ASSETS) return env.ASSETS.fetch(req);     // واجهة الإدارة (admin.html) كأصل ثابت خلف Access
    return new Response(SETUP_HTML, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'" } });
  },
  async scheduled(event, env, ctx) { if (!env.DB) return 0; await init(env.DB, env); const r = await backup(env.DB, env, 'daily'); try { const n = await billSweep(env.DB, env); if (n) await audit(env.DB, 'system', 'billing.sweep', n + ' إيصال اتمسح بعد سنة'); } catch (e) { } await audit(env.DB, 'system', 'backup', 'daily #' + r.id + (r.r2 ? ' +R2 ' + r.r2 : ' (بلا R2)')); return r.id; }
};
export const _test = { reset: () => { ready = null; certs = { at: 0, keys: null }; rsCache = { at: 0, v: null }; }, setVerifier: (f) => { verifierOverride = f; } };
