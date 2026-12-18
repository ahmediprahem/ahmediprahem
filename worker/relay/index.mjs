/* محطة «حصة ↔ زنها» على Cloudflare Workers + قاعدة D1 (تعمل على الخطة المجانية).
   - صندوق بريد مشفّر: تنقل رسائل مقفلة بين «حصة» (الأخصائي) و«زنها» (العميل) ولا تستطيع قراءة محتواها؛ التشفير من طرف إلى طرف (src/hx_crypto.js).
   - كل طلب موقَّع بمفتاح صاحبه (ECDSA P-256)؛ المحطة تتحقق من التوقيع ومن العلاقة (العميل يراسل أخصائيه فقط، والأخصائي عملاءه فقط).
   - تقدّم تطبيق «زنها» نفسه على الصفحة الرئيسية (/)، فرابط الدعوة = عنوان هذه المحطة.
   - الجداول تُنشأ تلقائياً أول مرة؛ يكفي ربط قاعدة D1 باسم DB. متغير اختياري REG_KEY: مفتاح تسجيل الأخصائيين (بدونه يقبل أي «حصة»).
   - لا تسجّل أي محتوى (لا console.log). يُبنى منه worker/relay/dist/worker.js بـ py build_web.py (يُضمَّن تطبيق «زنها» وأيقونته). */
const VER = '1.73';      // 3.18 كارت «ساعد أخصائيك يختار نظامك» (الخطط الجاهزة) اتشال من «زنها»
// 1.72:      // 2.85 تفريغ يوتيوب العام من الرابط مباشرة بـ Gemini (/v1/ai/ncyt)
// 1.71:      // 2.83 Smart Transcript: تفريغ بكشف اللغة (عربي/إنجليزي/مخلوط) + ملخص علمي عربي على درجات + ترجمة علمية؛      // 2.79 «زنها»: حالة اشتراكي من الأخصائي (تواريخ بس)؛ 2.76 «زنها»: المكملات في «خطتي»، وصور InBody والتحاليل في أقسامها بملفي الصحي؛ 2.75 «زنها»: الالتزام آخر ٧ أيام في النص، ومؤشر الميزان بالتاريخ؛ 2.73 ملخص المحاضرة الشامل (مصحّح من السياق) ومخطط ذهني في nclec؛ 2.72 تفريغ صوت الفيديو في «نيوترشن كوفي» (/v1/ai/nctr: Workers AI ثم Groq بسقف مجاني) ووضع nclec لأدوات المذاكرة؛ 2.70 «ذوقك في الأكل» شاشة واحدة في «زنها»؛ 2.61 مساعد Nutrition Coffee (ncask/ncexp/ncq/ncdeb/ncboard/ncnotes)؛ 2.59 مصفوفة «اكتب موضوعك» ووضع social (2.54)؛ 2.44 استرجاع نسخة العميل برابط من أخصائيه (arm 48 ساعة، مرة واحدة)؛ 2.43 نسخة العميل الاحتياطية المشفّرة (/v1/cbk/put)؛ 2.41 سقف يومي إجمالي للذكاء الاصطناعي يضبطه المالك من الإدارة (aicfg)؛ 2.38 «احفظ عندي»: نسخة الأخصائي الدائمة من الفحص (doc/keep)؛ 2.37 الفحوص والرسائل الصوتية في R2، والفحص 14 يوماً (doc/enc)؛ 2.36 خزنة النسخ الاحتياطي في R2 (D1 تحفظ علامة فقط)، ونقل تدريجي بالـCron مع تحقق
//      // 2.29 اسأل عن وجبتك (mealqa) وصوّر التلاجة (fridge)
// ---- 1.7: رخصة الأخصائي: كود تفعيل موقَّع بمفتاح المدير (ADMIN_PUB، مفتاح عام) يغني عن مفتاح التسجيل، فيُربط الأخصائي تلقائياً دون سر في الموقع
const b64uBytes = (x) => { x = x.replace(/-/g, '+').replace(/_/g, '/'); while (x.length % 4) x += '='; const b = atob(x), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
async function licOk(tok, env) {      // رخصة «زنها Pro»: موقّعة بمفتاح المدير، أو (1.89) رخصة تجربة مجانية موقّعة بمفتاح التجارب (trial:1، مدتها ≤ 16 يوماً)
  const t = String(tok || '').replace(/\s+/g, ''), parts = t.split('.'); if (parts.length !== 2 || !parts[0] || !parts[1] || t.length > 4000) return false;
  const ver = async (jwk) => { try { const key = await crypto.subtle.importKey('jwk', JSON.parse(jwk), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, b64uBytes(parts[1]), new TextEncoder().encode(parts[0])); } catch { return false; } };
  let p; try { p = JSON.parse(new TextDecoder().decode(b64uBytes(parts[0]))); } catch { return false; } const now = Math.floor(Date.now() / 1000);
  if (!p || p.v !== 1 || !p.u || (p.exp && p.exp <= now)) return false;
  if (env.ADMIN_PUB && await ver(env.ADMIN_PUB)) return true;
  return !!(env.TRIAL_PUB && p.trial === 1 && p.exp && p.iat && p.exp - p.iat <= 16 * 86400 && await ver(env.TRIAL_PUB));
}

const APP_HTML = /*HISSATI_HTML*/'<!doctype html><meta charset="utf-8"><title>زنها</title><p>ابنِ الملف بـ py build_web.py</p>'/*END*/;
const ICON_B64 = /*HISSATI_ICON*/''/*END*/;
const SW_JS = /*HISSATI_SW*/''/*END*/;
const QURAN_TXT = /*QURAN_TXT*/''/*END*/;                      // 0.58: نص المصحف (Tanzil، بلا تعديل) وخط Amiri Quran؛ يُطلبان عند فتح القارئ فقط ويُحفظان على الجوال
const QURAN_FONT = /*QURAN_FONT*/''/*END*/;
const ICONS = /*HISSATI_ICONS*/{}/*END*/;                          // أيقونات التثبيت من المتصفح: icon-192 / icon-512 / maskable-512 / apple-180
const LIM = { remind: 24, chunk: 900000, chunks: 40, keep: 7, xfer: 1500000, xferTtl: 900, body: 1600000, box: 450000, cat: 300000, label: 80, invitesActive: 300, perHour: 400, inbox: 100, skew: 300, groups: 60, gbox: 12000, gperHour: 600, gpoll: 100, gimg: 330000, gTtl: 30 * 86400, gimgTtl: 7 * 86400, vchunk: 610000, vparts: 10, vTtl: 7 * 86400, dTtl: 14 * 86400, keepParts: 6000, cbk: 2000000, cbkGap: 300, vperHour: 120 };
const enc = new TextEncoder();
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'authorization, content-type', 'access-control-max-age': '86400' };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS } });
const err = (status, code, msg) => json({ ok: false, code, error: msg }, status);

// ---------- التحقق من التوقيع (مطابق لـ HXC.signReq)
const b64u = (buf) => { const b = new Uint8Array(buf); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = (s) => { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const sha256 = (s) => crypto.subtle.digest('SHA-256', typeof s === 'string' ? enc.encode(s) : s);
const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
const pubOnly = (j) => ({ kty: 'EC', crv: 'P-256', x: String(j && j.x || ''), y: String(j && j.y || '') });
export const idOf = async (j) => b64u(await sha256('P-256.' + pubOnly(j).x + '.' + pubOnly(j).y)).slice(0, 22);
export const tokenHash = async (t) => b64u(await sha256('inv.' + t)).slice(0, 32);
export function parseAuth(h) { const m = /^Hissa id=([A-Za-z0-9_-]{22}),ts=(\d{9,11}),sig=([A-Za-z0-9_-]{40,120})$/.exec(String(h || '').trim()); return m ? { id: m[1], ts: +m[2], sig: m[3] } : null; }
export async function verify(pub, a, method, path, body) {
  try {
    const key = await crypto.subtle.importKey('jwk', pubOnly(pub), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, unb64u(a.sig), enc.encode(method + '\n' + path + '\n' + a.ts + '\n' + hex(await sha256(body || ''))));
  } catch { return false; }
}
const validJwk = (j) => j && typeof j === 'object' && /^[A-Za-z0-9_-]{40,50}$/.test(j.x || '') && /^[A-Za-z0-9_-]{40,50}$/.test(j.y || '');

// ---------- التخزين (D1)
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS dietitians (id TEXT PRIMARY KEY, sig TEXT NOT NULL, enc TEXT NOT NULL, name TEXT, created INTEGER)',
  'CREATE TABLE IF NOT EXISTS invites (h TEXT PRIMARY KEY, did TEXT NOT NULL, label TEXT, exp INTEGER, used INTEGER DEFAULT 0, cat TEXT, created INTEGER)',
  'CREATE INDEX IF NOT EXISTS invites_did ON invites (did)',
  'CREATE TABLE IF NOT EXISTS clients (id TEXT PRIMARY KEY, did TEXT NOT NULL, sig TEXT NOT NULL, enc TEXT NOT NULL, label TEXT, created INTEGER)',
  'CREATE INDEX IF NOT EXISTS clients_did ON clients (did)',
  'CREATE TABLE IF NOT EXISTS msgs (id INTEGER PRIMARY KEY AUTOINCREMENT, rcpt TEXT NOT NULL, sender TEXT NOT NULL, kind TEXT NOT NULL, body TEXT NOT NULL, ts INTEGER)',
  'CREATE INDEX IF NOT EXISTS msgs_rcpt ON msgs (rcpt, id)',
  'CREATE INDEX IF NOT EXISTS msgs_sender ON msgs (sender, ts)',
  'CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)',
  'CREATE TABLE IF NOT EXISTS push_subs (ep TEXT PRIMARY KEY, id TEXT NOT NULL, created INTEGER, last INTEGER DEFAULT 0)',
  'CREATE INDEX IF NOT EXISTS push_id ON push_subs (id)',
  'CREATE TABLE IF NOT EXISTS xfer (id TEXT PRIMARY KEY, cid TEXT NOT NULL, blob TEXT NOT NULL, exp INTEGER, claimed INTEGER DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS vaults (vid TEXT PRIMARY KEY, ah TEXT NOT NULL, head INTEGER DEFAULT 0, owner TEXT, created INTEGER)',
  'CREATE TABLE IF NOT EXISTS vault_vers (vid TEXT NOT NULL, ver INTEGER NOT NULL, up TEXT NOT NULL, n INTEGER, size INTEGER, dev TEXT, at INTEGER, PRIMARY KEY (vid, ver))',
  'CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY AUTOINCREMENT, did TEXT NOT NULL, scope TEXT NOT NULL, status TEXT NOT NULL, kind TEXT, title TEXT, body TEXT, media TEXT, link TEXT, note TEXT, likes INTEGER DEFAULT 0, comments INTEGER DEFAULT 0, created INTEGER)',
  'CREATE INDEX IF NOT EXISTS posts_feed ON posts (status, scope, id)',
  'CREATE INDEX IF NOT EXISTS posts_did ON posts (did, id)',
  'CREATE TABLE IF NOT EXISTS post_likes (pid INTEGER NOT NULL, uid TEXT NOT NULL, PRIMARY KEY (pid, uid))',
  'CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, pid INTEGER NOT NULL, uid TEXT NOT NULL, name TEXT, dr INTEGER DEFAULT 0, body TEXT, created INTEGER)',
  'CREATE INDEX IF NOT EXISTS comments_pid ON comments (pid, id)',
  'CREATE TABLE IF NOT EXISTS media (key TEXT PRIMARY KEY, did TEXT NOT NULL, type TEXT, size INTEGER, store TEXT, data TEXT, created INTEGER)',
  'CREATE TABLE IF NOT EXISTS remind (id TEXT PRIMARY KEY, mins TEXT NOT NULL, upd INTEGER)',
  'CREATE TABLE IF NOT EXISTS creds (uh TEXT PRIMARY KEY, did TEXT NOT NULL, h TEXT NOT NULL, salt TEXT NOT NULL, iter INTEGER NOT NULL, blob TEXT NOT NULL, exp INTEGER, created INTEGER)',
  'CREATE TABLE IF NOT EXISTS credtry (uh TEXT PRIMARY KEY, n INTEGER NOT NULL, t INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS grps (gid TEXT PRIMARY KEY, did TEXT NOT NULL, ah TEXT NOT NULL, created INTEGER)',
  'CREATE TABLE IF NOT EXISTS gmsgs (id INTEGER PRIMARY KEY AUTOINCREMENT, gid TEXT NOT NULL, sender TEXT NOT NULL, body TEXT NOT NULL, ts INTEGER)',
  'CREATE INDEX IF NOT EXISTS gm_idx ON gmsgs (gid, id)',
  'CREATE TABLE IF NOT EXISTS vault_chunks (vid TEXT NOT NULL, up TEXT NOT NULL, idx INTEGER NOT NULL, data TEXT NOT NULL, ts INTEGER, PRIMARY KEY (vid, up, idx))'
];
let ready = null;
const MIGRATE = ['ALTER TABLE push_subs ADD COLUMN kind TEXT', 'ALTER TABLE dietitians ADD COLUMN em TEXT', 'ALTER TABLE dietitians ADD COLUMN cnt INTEGER', 'ALTER TABLE dietitians ADD COLUMN act INTEGER', 'ALTER TABLE dietitians ADD COLUMN rep INTEGER', 'ALTER TABLE clients ADD COLUMN last INTEGER', 'ALTER TABLE remind ADD COLUMN ats TEXT'];      // 2.26: تذكيرات بتاريخ محدد (أوقات مطلقة فقط)      // 1.92: آخر ظهور لمستخدم «زنها» (وقت فقط)      // 1.91: بريد الأخصائي وعدد عملائه (أرقام فقط)          // جداول قديمة: أعمدة جديدة (يُتجاهل الخطأ إن وُجد العمود)
const init = (db) => ready || (ready = (async () => { for (const q of SCHEMA) await db.prepare(q).run(); for (const q of MIGRATE) { try { await db.prepare(q).run(); } catch { } } })().catch((e) => { ready = null; throw e; }));
const one = (db, q, ...a) => db.prepare(q).bind(...a).first();
const all = async (db, q, ...a) => (await db.prepare(q).bind(...a).all()).results || [];
const run = (db, q, ...a) => db.prepare(q).bind(...a).run();
const now = () => Math.floor(Date.now() / 1000);
async function whoIs(db, id) {
  const d = await one(db, 'SELECT id, sig, enc, name FROM dietitians WHERE id = ?', id); if (d) return { role: 'd', id, sig: JSON.parse(d.sig), enc: JSON.parse(d.enc), name: d.name };
  const c = await one(db, 'SELECT id, did, sig, enc, last FROM clients WHERE id = ?', id); if (c) return { role: 'c', id, did: c.did, sig: JSON.parse(c.sig), enc: JSON.parse(c.enc), last: c.last || 0 };
  return null;
}
async function authed(req, db, path, body, selfPub) {   // selfPub: للتسجيل والانضمام (المفتاح في الجسم نفسه)
  const a = parseAuth(req.headers.get('authorization')); if (!a) return { e: err(401, 'auth', 'توقيع مفقود') };
  if (Math.abs(now() - a.ts) > LIM.skew) return { e: err(401, 'clock', 'وقت الجهاز غير مضبوط') };
  let who = null, pub = selfPub;
  if (selfPub) { if (a.id !== await idOf(selfPub)) return { e: err(401, 'auth', 'المعرّف لا يطابق المفتاح') }; }
  else { who = await whoIs(db, a.id); if (!who) return { e: err(401, 'unknown', 'غير مسجّل') }; pub = who.sig; }
  if (!await verify(pub, a, req.method, path, body)) return { e: err(401, 'auth', 'توقيع غير صالح') };
  if (who && who.role === 'c' && now() - (who.last || 0) > 3600) await run(db, 'UPDATE clients SET last = ? WHERE id = ?', now(), a.id).catch(() => { });      // 1.92: آخر ظهور، مرة كل ساعة على الأكثر
  return { id: a.id, who };
}

// ---------- الإشعارات (Web Push بلا محتوى): المحطة لا ترسل أي بيانات عبر خدمات Google/Apple — فقط «لديك جديد»، والتطبيق يجلب الرسالة المشفّرة بنفسه.
// مفاتيح VAPID تُولَّد تلقائياً أول مرة وتُحفظ في D1 (لا إعداد مطلوب). الاشتراكات من خدمات الدفع المعروفة فقط، وإشعار واحد كل 30 ثانية لكل جهاز.
const PUSH_HOSTS = /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)\/[^\s]{8,900}$/;
const PUSH = { gap: 30, perId: 5 }; let vapidC = null; const jwtC = new Map();
async function vapid(db) {
  if (vapidC) return vapidC;
  let r = await one(db, "SELECT v FROM kv WHERE k = 'vapid'");
  if (!r) {
    const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const v = JSON.stringify({ pub: b64u(await crypto.subtle.exportKey('raw', k.publicKey)), priv: await crypto.subtle.exportKey('jwk', k.privateKey) });
    await run(db, "INSERT OR IGNORE INTO kv (k, v) VALUES ('vapid', ?)", v); r = await one(db, "SELECT v FROM kv WHERE k = 'vapid'");
  }
  const v = JSON.parse(r.v); v.key = await crypto.subtle.importKey('jwk', v.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']); return (vapidC = v);
}
async function vapidAuth(db, aud, sub) {
  const c = jwtC.get(aud); if (c && c.exp - now() > 600) return c.h;
  const v = await vapid(db), exp = now() + 12 * 3600, part = (o) => b64u(enc.encode(JSON.stringify(o)));
  const unsigned = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud, exp, sub });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, v.key, enc.encode(unsigned));
  const h = 'vapid t=' + unsigned + '.' + b64u(sig) + ', k=' + v.pub; jwtC.set(aud, { h, exp }); return h;
}
async function pushTo(db, id, origin, kind) {
  const rows = await all(db, 'SELECT ep, last FROM push_subs WHERE id = ?', id), t = now();
  await Promise.all(rows.filter((r) => t - (r.last || 0) >= PUSH.gap).map(async (r) => {
    try {
      const res = await fetch(r.ep, { method: 'POST', headers: { TTL: '86400', Urgency: 'high', 'Content-Length': '0', Authorization: await vapidAuth(db, new URL(r.ep).origin, origin) } });
      if (res.status === 404 || res.status === 410) await run(db, 'DELETE FROM push_subs WHERE ep = ?', r.ep); else await run(db, 'UPDATE push_subs SET last = ?, kind = ? WHERE ep = ?', t, kind || 'msg', r.ep);
    } catch { /* خدمة الإشعارات غير متاحة: تُعاد المحاولة مع الرسالة التالية */ }
  }));
}

// ---------- 1.28 مساعد الطعام بالذكاء الاصطناعي (Gemini) — المفتاح سرّ على الخادم فقط (env.GEMINI_API_KEY) ولا يصل للمتصفح أبداً
const AI = { model: 'gemini-2.5-flash-lite', fallback: 'gemini-3.5-flash-lite',      // طلب المالك 2.5؛ وغوغل لا تتيحه للحسابات الجديدة (404) فيُستعمل البديل الذي توصي به تلقائياً
  perDay: 40, mealPerDay: 60, recipePerDay: 30, socialPerDay: 60, ncPerDay: 120, planPerDay: 160, tplanPerDay: 60, labPerDay: 40, inbodyPerDay: 40, bodytxPerDay: 80, medsPerDay: 40, medInfoPerDay: 150, labRefPerDay: 60, imgPerDay: 20, imgAll: 150, lookPerDay: 80, demoPerDay: 150, demoIpPerDay: 40, img: 1200000, text: 600, timeout: 28000, budget: 45000, cacheDays: 30, cool: {} };
const AI_BASE = 'أنت مساعد تغذية داخل تطبيق «زنها» العربي. اكتب بالعربية الفصحى البسيطة القصيرة التي يفهمها أي شخص، وكل نقطة في القوائم جملة قصيرة واحدة (نحو 15 كلمة أو أقل). القيم الغذائية تقديرية دائماً؛ لا تدّعِ الدقة. لا تشخّص أمراضاً ولا تصف علاجاً. أعد JSON فقط بالمفاتيح المطلوبة.';
// 1.56 تقييم المكملات — الجدول المرجعي (اعتمده المالك 2026-11-27؛ يعمل حيث env.AI_SUPP='1': hissati وhissati-preview).
// [المكمّل، المدى المعتاد للبالغين، الحد الأعلى الآمن، درجة الدليل وفق AIS (أ قوي/ب ناشئ/ج ضعيف/د خطِر)، الفوائد المثبتة، تحذيرات، المصدر، التوقيت والتعارض مع الطعام]
export const SUPP_REF = [
  ['فيتامين د (D3 أفضل من D2)', '600–800 وحدة يومياً (15–20 ميكروجرام)؛ جرعات العلاج من النقص بإشراف طبي', '4000 وحدة يومياً (100 ميكروجرام)', 'أ عند النقص', 'صحة العظام وامتصاص الكالسيوم عند من لديه نقص؛ لم يثبت أنه يمنع أمراض القلب أو السرطان عند غير الناقصين', 'الزيادة تسبب ارتفاع الكالسيوم؛ حذر مع حصوات الكلى وبعض مدرات البول؛ يُفضّل قياس المستوى بالتحليل', 'NIH ODS؛ IOM 2011', 'مع أكبر وجبة فيها دهون (أي وقت من اليوم) لأنه يذوب في الدهون؛ لا تعارض غذائي مهم'],
  ['أوميجا 3 (EPA+DHA)', '250–500 ملجم EPA+DHA يومياً للصحة العامة؛ 1–4 جرام لارتفاع الدهون الثلاثية بإشراف طبي', 'حتى 5 جرام EPA+DHA يومياً آمن (EFSA)', 'أ لخفض الدهون الثلاثية، ج للوقاية العامة من أمراض القلب', 'خفض الدهون الثلاثية؛ الأكل الغني بالسمك مرتبط بصحة القلب، ونتائج الكبسولات للوقاية متباينة', 'حذر مع مميعات الدم (الوارفارين)؛ الجرعات العالية قد ترفع خطر الرجفان الأذيني؛ حساسية الأسماك؛ المهم كمية EPA+DHA لا وزن زيت السمك', 'NIH ODS؛ EFSA 2012', 'مع وجبة فيها دهون لتحسين الامتصاص وتقليل الطعم والارتجاع؛ يمكن تقسيم الجرعة؛ لا تعارض غذائي مهم'],
  ['الكرياتين مونوهيدرات', '3–5 جرام يومياً؛ أو تحميل 0.3 جم/كجم يومياً لـ5–7 أيام ثم 3–5 جرام', 'آمن حتى 30 جرام يومياً لسنوات قصيرة عند الأصحاء (ISSN)؛ لا حاجة لأكثر من 5 جرام', 'أ', 'زيادة القوة والأداء في المجهود القصير العالي، وزيادة الكتلة العضلية مع تمارين المقاومة؛ تظهر الفائدة خلال 3–4 أسابيع بلا تحميل', 'زيادة وزن 1–2 كجم ماء؛ تجنّبه مع أمراض الكلى إلا بإذن الطبيب؛ لا داعي لأنواع أغلى من المونوهيدرات', 'ISSN 2017 (Kreider)؛ AIS', 'أي وقت يومياً بانتظام (الاستمرار أهم من التوقيت)، ويمكن بعد التمرين مع وجبة فيها كربوهيدرات وبروتين؛ اشرب ماءً كافياً'],
  ['بروتين الواي / مساحيق البروتين', '20–40 جرام في الوجبة (0.25–0.4 جم/كجم)؛ إجمالي اليوم 1.4–2 جم/كجم للرياضيين من الأكل والمكمل معاً', 'لا حد محدد؛ الزيادة فوق الحاجة لا تفيد', 'أ (غذاء رياضي)', 'وسيلة سهلة لإكمال احتياج البروتين وبناء العضل مع التمرين؛ لا تفوق الأكل إن كان البروتين كافياً', 'أمراض الكلى؛ حساسية الحليب أو اللاكتوز؛ اختر منتجاً بشهادة فحص مستقل', 'ISSN 2017 (Jäger)؛ AIS', 'بعد التمرين أو بين الوجبات لإكمال الاحتياج؛ لا تعارض غذائي مهم؛ تجنّبه مع حساسية الحليب'],
  ['الكافيين', '3–6 ملجم/كجم قبل التمرين بنحو 60 دقيقة', '400 ملجم يومياً للبالغين الأصحاء؛ 200 ملجم للحامل', 'أ', 'تحسين الأداء في التحمل والمجهود العالي وتقليل الإحساس بالتعب', 'أرق وقلق وخفقان وارتفاع ضغط؛ احسب القهوة والشاي ومشروبات الطاقة معاً', 'ISSN 2021؛ EFSA 2015', 'قبل التمرين بـ30–60 دقيقة، وتجنّبه قبل النوم بنحو 6 ساعات؛ يقلل امتصاص الحديد إذا أُخذ معه'],
  ['المغنيسيوم', '310–420 ملجم يومياً من الأكل والمكمل', '350 ملجم يومياً من المكملات وحدها', 'أ عند النقص، ج للنوم والتشنجات', 'تصحيح النقص؛ الدليل على تحسين النوم أو منع التشنجات ضعيف', 'إسهال مع الجرعات العالية؛ حذر مع أمراض الكلى', 'NIH ODS؛ IOM', 'مع الطعام أو مساءً لتقليل اضطراب المعدة؛ افصله نحو ساعتين عن جرعات الكالسيوم والزنك العالية'],
  ['الحديد', '8 ملجم للرجال، 18 ملجم للنساء 19–50، 27 ملجم للحامل (من الأكل والمكمل)', '45 ملجم يومياً حديد عنصري', 'أ عند النقص المثبت', 'علاج نقص الحديد والأنيميا الناتجة عنه بعد التحليل (الفيريتين)', 'لا تأخذه بلا تحليل؛ بعيداً عن الشاي والقهوة والكالسيوم ومع فيتامين ج؛ إمساك؛ خطِر على الأطفال إن ابتلعوه', 'NIH ODS؛ AIS', 'على معدة فارغة أو مع قليل من الطعام إن سبب اضطراباً، مع فيتامين ج أو عصير برتقال؛ افصله ساعتين على الأقل عن الشاي والقهوة والحليب ومنتجات الألبان ومكملات الكالسيوم والنخالة'],
  ['الزنك', '8 ملجم للنساء، 11 ملجم للرجال', '40 ملجم يومياً', 'أ عند النقص، ب لتقصير نزلات البرد', 'تصحيح النقص؛ أقراص الاستحلاب قد تقصّر مدة البرد قليلاً', 'الاستعمال الطويل فوق الحد يسبب نقص النحاس', 'NIH ODS', 'قبل الأكل بساعة أو بعده بساعتين (مع الأكل إن سبب غثياناً)؛ الحبوب الكاملة والبقول (الفيتات) تقلل امتصاصه؛ افصله عن الحديد والكالسيوم'],
  ['فيتامين ب12', '2.4 ميكروجرام يومياً؛ جرعات أعلى آمنة عادةً للنباتيين وكبار السن ومستخدمي الميتفورمين', 'لا حد محدد', 'أ عند النقص', 'ضروري للنباتيين وضعاف الامتصاص؛ يصحح الأنيميا الناتجة عن نقصه', 'آمن غالباً؛ الأفضل التحليل عند الشك في النقص', 'NIH ODS', 'أي وقت ويُفضّل صباحاً؛ لا تعارض غذائي مهم'],
  ['الكالسيوم', '1000–1200 ملجم يومياً من الأكل والمكمل؛ لا تزيد الجرعة الواحدة عن 500 ملجم', '2500 ملجم (19–50 سنة)، 2000 ملجم (51 فأكثر)', 'أ عند قلة الألبان', 'صحة العظام عند من لا يأخذ كفايته من الأكل', 'حصوات الكلى، إمساك؛ يقلل امتصاص الحديد', 'NIH ODS', 'كربونات الكالسيوم مع الطعام، والسترات في أي وقت؛ لا تزد عن 500 ملجم في المرة؛ افصله عن الحديد والزنك؛ السبانخ والنخالة تقلل امتصاصه'],
  ['فيتامين ج', '75 ملجم للنساء، 90 ملجم للرجال', '2000 ملجم يومياً', 'ج للوقاية من البرد', 'تصحيح النقص؛ قد يقصّر مدة البرد قليلاً مع الاستعمال المنتظم، ولا يمنعه', 'الجرعات العالية تسبب إسهالاً وحصوات عند المعرّضين', 'NIH ODS', 'أي وقت، ومع الطعام إن سبب حموضة؛ يزيد امتصاص الحديد من الأكل النباتي'],
  ['الفيتامينات المتعددة', 'جرعات قريبة من الاحتياج اليومي (نحو 100% من القيمة اليومية)', 'انتبه لأي مكوّن فوق حده الأعلى', 'ب', 'مفيدة لمن يأكل قليلاً أو بأنظمة مقيدة؛ لا فائدة مثبتة لمن غذاؤه متوازن', 'الجرعات الضخمة غير مفيدة وقد تضر (فيتامين أ، الحديد)', 'NIH ODS؛ AIS', 'مع وجبة (الإفطار أو الغداء) لتحسين امتصاص الفيتامينات الذائبة في الدهون؛ افصلها عن الشاي والقهوة إن احتوت حديداً'],
  ['بيتا ألانين', '3.2–6.4 جرام يومياً مقسمة (نحو 65 ملجم/كجم) لمدة 2–4 أسابيع على الأقل', 'لا حد محدد؛ التنميل يزيد مع الجرعة الكبيرة', 'أ', 'تحسين الأداء في المجهود العالي الذي يستمر 1–4 دقائق', 'تنميل في الجلد مؤقت وغير ضار؛ قسّم الجرعة', 'ISSN 2015؛ AIS', 'جرعات مقسمة مع الوجبات على مدار اليوم لتقليل التنميل؛ التوقيت حول التمرين غير ضروري'],
  ['عصير الشمندر / النترات', '6–8 مليمول نترات (نحو 350–500 ملجم) قبل التمرين بـ2–3 ساعات', 'لا حد محدد للعصير الطبيعي', 'أ', 'تحسين التحمل وكفاءة استهلاك الأكسجين', 'قد يغيّر لون البول؛ لا تستعمل غسول الفم المطهّر معه', 'AIS', 'قبل التمرين بـ2–3 ساعات'],
  ['الكولاجين', '10–15 جرام مع فيتامين ج قبل النشاط بـ30–60 دقيقة', 'لا حد محدد', 'ب', 'دليل ناشئ لصحة الأوتار والمفاصل؛ ليس مصدراً جيداً لبناء العضل', 'بروتين غير كامل؛ لا يغني عن البروتين العادي', 'AIS', 'قبل النشاط بـ30–60 دقيقة مع مصدر لفيتامين ج'],
  ['الأحماض الأمينية المتفرعة BCAA', '—', '—', 'ج', 'لا فائدة إضافية إن كان البروتين اليومي كافياً', 'الأفضل إنفاق ثمنها على بروتين كامل', 'ISSN؛ AIS', '—'],
  ['البيوتين', '30 ميكروجرام يومياً', 'لا حد محدد', 'ج للشعر والأظافر', 'لا دليل كافٍ على تقوية الشعر عند غير الناقصين', 'الجرعات العالية تُفسد نتائج تحاليل (الغدة الدرقية، إنزيمات القلب): أخبر الطبيب قبل التحليل', 'FDA 2019؛ NIH ODS', 'مع الطعام؛ أخبر الطبيب والمختبر قبل أي تحليل دم وقد يُطلب إيقافه قبلها بأيام'],
  ['حارقات الدهون ومنشطات الهرمونات', '—', '—', 'د', 'لا فائدة مثبتة تُذكر', 'خطر تلوث بمواد محظورة أو ضارة بالقلب والكبد؛ تجنّبها', 'AIS (المجموعة د)؛ FDA', '—']
];
const SUPP_TXT = SUPP_REF.map((r) => '- ' + r[0] + ': المدى ' + r[1] + '؛ الحد الأعلى ' + r[2] + '؛ الدليل ' + r[3] + '؛ الفوائد ' + r[4] + '؛ تحذيرات ' + r[5] + '؛ التوقيت والطعام ' + r[7] + ' (' + r[6] + ')').join('\n');
// 1.57 قسم الأعشاب — الجدول المرجعي (اعتمده المالك 2026-11-27؛ يعمل حيث env.AI_HERB='1': hissati وhissati-preview).
// [العشب، الاسم العلمي، الاستعمال والكمية المعتادة، درجة الدليل (أ قوي/ب متوسط/ج محدود أو تقليدي)، الفائدة المحتملة، تحذيرات وتداخلات، تجنّبه إذا، المصدر]
export { aiSchema };
export const HERB_REF = [
  ['النعناع', 'Mentha × piperita', 'شاي: 1–2 ملعقة صغيرة أوراق مجففة لكوب ماء مغلي، حتى 3 مرات يومياً؛ كبسولات زيت النعناع المغلفة للقولون بإشراف', 'ب لزيت النعناع في القولون العصبي، ج للشاي', 'زيت النعناع المغلف يخفف أعراض القولون العصبي (ألم وانتفاخ)؛ الشاي مستعمل تقليدياً لعسر الهضم', 'قد يزيد الحرقة والارتجاع', 'ارتجاع المريء الشديد؛ الزيت العطري للرضع والأطفال الصغار', 'NCCIH؛ EMA'],
  ['البابونج', 'Matricaria chamomilla', 'شاي: 1–3 جرام زهور مجففة لكوب، 3–4 مرات يومياً', 'ج', 'مستعمل تقليدياً للاسترخاء والهضم؛ دليل محدود على تحسين النوم والقلق الخفيف', 'حساسية لمن يتحسس من نباتات الفصيلة النجمية (الأقحوان)؛ قد يتداخل مع مميعات الدم (الوارفارين)', 'حساسية الأقحوان؛ مع الوارفارين إلا بإذن الطبيب', 'NCCIH؛ EMA'],
  ['الينسون (اليانسون)', 'Pimpinella anisum', 'شاي: 1–3.5 جرام بذور مهروسة لكوب، حتى 3 مرات يومياً', 'ج', 'مستعمل تقليدياً للانتفاخ والتقلصات الهضمية الخفيفة', 'حساسية؛ الزيت العطري المركز لا يُشرب', 'جرعات علاجية في الحمل والرضاعة بلا استشارة', 'EMA'],
  ['الشمر', 'Foeniculum vulgare', 'شاي: 1.5–2.5 جرام بذور مهروسة لكوب، حتى 3 مرات يومياً', 'ج', 'مستعمل تقليدياً للانتفاخ والمغص الهضمي الخفيف', 'يحتوي الإستراجول: لا يُنصح بالاستعمال الطويل', 'الحمل والرضاعة والرضّع إلا باستشارة', 'EMA (HMPC)'],
  ['الزنجبيل', 'Zingiber officinale', '1–2 جرام يومياً (طازجاً أو مجففاً) للغثيان؛ كتوابل في الطعام', 'ب للغثيان', 'يخفف الغثيان، ومنه غثيان الحمل الخفيف ودوار الحركة', 'حرقة واضطراب معدة؛ الجرعات الكبيرة قد تزيد النزيف مع مميعات الدم', 'مكملات الزنجبيل في الحمل بلا استشارة؛ قبل الجراحة', 'NCCIH'],
  ['القرفة', 'Cinnamomum (كاسيا وسيلاني)', 'كتوابل في الطعام (نحو نصف إلى ملعقة صغيرة يومياً)', 'ج', 'نتائج متباينة وصغيرة على سكر الدم؛ لا تغني عن علاج السكري', 'القرفة الكاسيا غنية بالكومارين وقد تضر الكبد بكميات كبيرة ومستمرة؛ مع أدوية السكر قد ينخفض السكر', 'أمراض الكبد؛ الإكثار اليومي من الكاسيا', 'NCCIH؛ EFSA (الكومارين)'],
  ['الكركم', 'Curcuma longa', 'كتوابل في الطعام؛ مكملات الكركمين بجرعات الدراسات بإشراف', 'ج', 'دليل محدود على تخفيف آلام المفاصل', 'مكملات الكركم المركزة ارتبطت بحالات أذى للكبد؛ مع مميعات الدم', 'حصوات المرارة؛ أمراض الكبد؛ مع الوارفارين؛ المكملات في الحمل', 'NCCIH'],
  ['الحلبة', 'Trigonella foenum-graecum', 'منقوع البذور أو في الطعام؛ الدراسات استعملت 5–25 جرام بذور يومياً', 'ج', 'دليل محدود على خفض سكر الدم وزيادة إدرار الحليب', 'قد تخفض السكر مع أدوية السكري؛ حساسية لمن يتحسس من الفول السوداني والحمص؛ رائحة العرق والبول', 'الحمل (قد تحفّز الانقباضات)؛ مع أدوية السكر بلا متابعة', 'NCCIH'],
  ['حبة البركة', 'Nigella sativa', 'نصف إلى ملعقة صغيرة بذور يومياً؛ الدراسات استعملت 1–3 جرام', 'ج', 'دليل ناشئ لتحسن بسيط في الضغط والدهون وسكر الدم', 'قد تخفض الضغط والسكر مع الأدوية؛ تقارير قليلة عن أذى الكلى بجرعات كبيرة', 'جرعات كبيرة في الحمل؛ أمراض الكلى', 'مراجعات منهجية؛ NIH'],
  ['الميرمية', 'Salvia officinalis', 'شاي خفيف: 1–2 جرام أوراق لكوب، لفترات قصيرة', 'ج', 'دليل محدود لتخفيف هبات الحرارة؛ مستعملة تقليدياً للهضم والتهاب الحلق (غرغرة)', 'تحتوي الثوجون: لا للاستعمال الطويل بجرعات كبيرة ولا للزيت العطري', 'الحمل؛ الرضاعة (قد تقلل الحليب)؛ الصرع', 'EMA'],
  ['الزعتر', 'Thymus vulgaris', 'شاي: 1–2 جرام لكوب، حتى 3 مرات يومياً؛ كتوابل', 'ج', 'مستعمل تقليدياً لتخفيف السعال المصاحب للبرد', 'الزيت العطري غير المخفف خطِر عند شربه؛ حساسية', 'حساسية للفصيلة الشفوية (النعناع والمردقوش)', 'EMA'],
  ['الكركديه', 'Hibiscus sabdariffa', '1–3 أكواب يومياً من المنقوع', 'ب لخفض بسيط في الضغط', 'خفض بسيط في ضغط الدم عند من لديه ارتفاع خفيف', 'قد يزيد خفض الضغط مع أدوية الضغط؛ يتداخل مع بعض الأدوية (مثل الهيدروكلوروثيازيد)', 'الحمل؛ ضغط منخفض؛ مع أدوية الضغط بلا متابعة', 'مراجعات منهجية'],
  ['العرقسوس', 'Glycyrrhiza glabra', 'كمشروب بكميات معتدلة ولفترات قصيرة', 'ج', 'مستعمل تقليدياً للهضم والسعال؛ دليل محدود', 'الإكثار يرفع الضغط ويخفض البوتاسيوم؛ يتداخل مع أدوية الضغط والمدرات والديجوكسين', 'ارتفاع الضغط؛ أمراض القلب والكلى؛ الحمل', 'NCCIH؛ EMA'],
  ['الجنكة', 'Ginkgo biloba', 'مكملات مقننة فقط (لا تؤكل البذور)', 'ج', 'لم يثبت أنها تحسّن الذاكرة أو تمنع الخرف', 'تزيد خطر النزيف مع مميعات الدم والأسبرين؛ البذور النيئة سامة', 'مع المميعات؛ قبل الجراحة؛ الصرع؛ الحمل', 'NCCIH'],
  ['الجنسنج', 'Panax ginseng', 'مكملات مقننة لفترات قصيرة', 'ج', 'دليل محدود على تحسين الطاقة والتركيز', 'أرق وصداع وارتفاع ضغط؛ يتداخل مع الوارفارين وأدوية السكر', 'الحمل والرضاعة؛ ارتفاع الضغط غير المنضبط', 'NCCIH'],
  ['الشاي الأخضر', 'Camellia sinensis', '3–5 أكواب يومياً من المشروب آمنة للبالغين', 'ج', 'أثر ضئيل على الوزن؛ مصدر لمضادات الأكسدة', 'مستخلص الشاي الأخضر المركز ارتبط بأذى الكبد؛ فيه كافيين؛ يقلل امتصاص الحديد', 'أمراض الكبد (للمستخلص)؛ الحمل (احسب الكافيين)؛ فقر الدم (افصله عن الأكل)', 'NCCIH؛ EFSA 2018'],
  ['المورينجا', 'Moringa oleifera', 'الأوراق كغذاء أو مسحوقها بكميات معتدلة', 'ج', 'الأوراق مغذية؛ أدلة محدودة على سكر الدم', 'قد تخفض السكر والضغط مع الأدوية؛ الجذور واللحاء لا تؤكل', 'الحمل (الجذر واللحاء)؛ مع أدوية السكر بلا متابعة', 'مراجعات منهجية'],
  ['السنامكي', 'Senna alexandrina', 'ملين قصير المدى لا يزيد عن أسبوع وبالجرعة المذكورة على العبوة', 'أ كملين قصير المدى', 'ملين منبّه فعّال للإمساك العارض', 'الاستعمال الطويل يسبب الاعتماد ونقص البوتاسيوم؛ مغص وإسهال', 'الأطفال دون 12 سنة؛ الحمل والرضاعة بلا استشارة؛ انسداد أو التهاب الأمعاء', 'EMA؛ FDA'],
  ['الثوم', 'Allium sativum', 'في الطعام؛ المكملات بإشراف', 'ج', 'أثر بسيط على الضغط والكوليسترول', 'مكملات الثوم تزيد النزيف مع المميعات؛ تقلل فاعلية بعض أدوية فيروس نقص المناعة', 'قبل الجراحة؛ مع المميعات (للمكملات)', 'NCCIH'],
  ['إكليل الجبل (الروزماري)', 'Salvia rosmarinus', 'كتوابل أو شاي خفيف', 'ج', 'مستعمل تقليدياً للهضم؛ أدلة محدودة', 'الزيت العطري بجرعات كبيرة خطِر', 'الصرع؛ جرعات علاجية في الحمل', 'EMA'],
  ['الكمون', 'Cuminum cyminum', 'كتوابل في الطعام', 'ج', 'دليل محدود على تخفيف الانتفاخ والقولون العصبي', 'آمن بكميات الطعام؛ قد يخفض السكر مع الأدوية بجرعات كبيرة', '—', 'مراجعات منهجية']
];
const HERB_TXT = HERB_REF.map((r) => '- ' + r[0] + ' (' + r[1] + '): الاستعمال ' + r[2] + '؛ الدليل ' + r[3] + '؛ الفائدة المحتملة ' + r[4] + '؛ تحذيرات وتداخلات ' + r[5] + '؛ تجنّبه إذا ' + r[6] + ' (' + r[7] + ')').join('\n');
// 2.07 (المحطة 1.48) مفاتيح تحاليل الملف الطبي في «زنها Pro» (LAB في src/med_ui.js) — المساعد يطابق إليها فقط، والتقييم والنصائح من جدول الملف الطبي نفسه لا من المساعد
export const LAB_KEYS = { fbg: 'fasting blood glucose/sugar (FBS)', hba1c: 'HbA1c glycated hemoglobin', ins: 'fasting insulin', tc: 'total cholesterol', ldl: 'LDL cholesterol', hdl: 'HDL cholesterol', tg: 'triglycerides', alt: 'ALT/SGPT', ast: 'AST/SGOT', ggt: 'GGT', tsh: 'TSH', ft4: 'free T4', ft3: 'free T3', testo: 'total testosterone', ftesto: 'free testosterone', cort: 'morning cortisol', hscrp: 'hs-CRP', crp: 'CRP (standard)', hb: 'hemoglobin (Hb/HGB)', mcv: 'MCV', ferritin: 'ferritin', tsat: 'transferrin saturation', tibc: 'TIBC', vitd: 'vitamin D 25-OH', b12: 'vitamin B12', holotc: 'active B12 (holoTC)', mma: 'methylmalonic acid', fol: 'serum folate', rbcfol: 'RBC folate', b1: 'vitamin B1 thiamine', vita: 'vitamin A retinol', inr: 'INR', zn: 'zinc', cu: 'copper', ca: 'calcium (corrected)', mg: 'magnesium', k: 'potassium', phos: 'phosphorus', hco3: 'bicarbonate', pth: 'intact PTH', uic: 'urinary iodine', creat: 'creatinine', egfr: 'eGFR', uacr: 'urine albumin/creatinine ratio', ua: 'uric acid', alb: 'albumin', preal: 'prealbumin', ck: 'creatine kinase CK' };
const LAB_KEYS_P = Object.entries(LAB_KEYS).map(([k, v]) => k + '=' + v).join('، ');
const LAB_UNIT = /(mg|g|ng|pg|µg|ug|mcg|mmol|umol|µmol|nmol|pmol|meq|iu|miu|uiu|µiu|mu|u|ml|cells?)\s*\/\s*(dl|l|ml|ul|µl|mm3|day|min|24\s*h|hr?)\b|%|\bfl\b|\bpg\b|10\s*[\^x*]\s*\d|\bx\s*10\b|\bmm\s*\/?\s*h(r|our)?\b|ml\/min/i, LAB_TEST = /glucose|sugar|\bhb\s*a|a\s*[1l]\s*c\b|insulin|cholest|triglycer|\bldl\b|\bhdl\b|\bvldl\b|\balt\b|\bast\b|sgpt|sgot|\bggt\b|gamma|\btsh\b|\bf?t[34]\b|thyro|testost|cortisol|\bh?s?-?crp\b|reactive|ha?emoglobin|\bhb\b|\bhgb\b|\bmcv\b|\bmch|ferritin|transferrin|\btibc\b|\biron\b|vitamin|\bvit\b|\bb\s*12\b|cobalamin|folate|folic|thiamin|retinol|zinc|copper|calcium|magnes|potass|phosph|bicarb|\bpth\b|parathyroid|iodine|creatin|\begfr\b|albumin|uric|prealb|\bck\b|\bcpk\b|sodium|chlorid|platelet|\bplt\b|\bwbc\b|\brbc\b|\bhct\b|hematocrit|neutro|lymph|monocyt|eosin|basoph|bilirubin|alkaline|\balp\b|\burea\b|\bbun\b|lipase|amylase|\bpsa\b|\besr\b|\binr\b|prothrombin|\bmma\b|methylmalon|holotc|سكر|جلوكوز|كوليسترول|دهون|هيموجلوبين|فيتامين|حديد|فيريتين|كرياتينين|كالسيوم|بوتاسيوم|ماغنسيوم|زنك|إنزيم|انزيم|غدة|حمض/i, LAB_DATE = /\b(\d{1,2}[\/.-]\d{1,2}[\/.-](19|20)\d{2}|(19|20)\d{2}[\/.-]\d{1,2}[\/.-]\d{1,2})\b/, LAB_DKEY = /date|collect|report|sample|تاريخ/i;
const LAB_PII = /\b(patient|name|pt\.?\s*name|mr\.?|mrs\.?|ms\.?|national\s*id|id\s*no|passport|mobile|phone|tel|address|e-?mail|ref(erred)?\.?\s*by|doctor|dr|signed|signature|consultant|physician|pathologist|director|birth|dob|age\s*\/|visit\s*no|file\s*no|barcode|account)\b|الاسم|اسم المريض|الرقم القومي|رقم الهوية|العنوان|الهاتف|الموبايل|المحمول|الطبيب|تاريخ الميلاد|الدكتور|د\./i;
export function labScrub(t) {      // دفاع ثانٍ (الأول عند الأخصائي): قائمة سماح — سطر فيه رقم مع وحدة أو اسم تحليل فقط؛ لا بريد ولا هاتف ولا أرقام طويلة ولا أسطر بيانات شخصية
  return String(t || '').split(/\r?\n/).map((l) => {
    const dm = LAB_DKEY.test(l) && l.match(LAB_DATE); if (LAB_PII.test(l)) return dm ? 'Date: ' + dm[0] : '';
    l = l.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, ' ').replace(/\+?\d[\d\s-]{8,}\d/g, ' ').replace(/\b\d{7,}\b/g, ' ').replace(/\s{2,}/g, ' ').trim();
    if (!/\d/.test(l)) return ''; return LAB_UNIT.test(l) || LAB_TEST.test(l) ? l : dm ? 'Date: ' + dm[0] : '';
  }).filter((l) => l.length > 1).join('\n').slice(0, 6000);
}
// 2.30 «زنها بودي»: ورقة InBody — نفس دفاع الفحوص: سطور فيها أرقام فقط، بلا اسم ولا هوية ولا هاتف ولا أرقام طويلة
const IB_PII = /\b(name|patient|mobile|phone|tel|address|e-?mail|birth|dob|barcode|account|member)\b|الاسم|الهاتف|الموبايل|المحمول|العنوان|تاريخ الميلاد|الرقم القومي/i;
export function ibScrub(t) {
  return String(t || '').split(/\r?\n/).map((l) => {
    if (IB_PII.test(l)) return '';
    l = l.replace(/\bID\b\s*[:.#]?\s*[\w-]+/gi, ' ').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, ' ').replace(/\+?\d[\d\s-]{8,}\d/g, ' ').replace(/\b\d{7,}\b/g, ' ').replace(/\s{2,}/g, ' ').trim();
    return /\d/.test(l) ? l : '';
  }).filter((l) => l.length > 1).join('\n').slice(0, 7000);
}
// المفتاح: [الحد الأدنى، الأعلى] — أي قيمة خارجها تُترك فارغة (يراجعها الأخصائي)
export const IB_K = { w: [20, 300], tbw: [10, 120], icw: [5, 80], ecw: [3, 50], prot: [2, 30], min: [0.5, 10], bfm: [1, 200], ffm: [15, 150], smm: [5, 90], bmi: [10, 80], pbf: [2, 75], whr: [0.5, 1.6], vfl: [1, 30], vfa: [5, 400], bmr: [600, 4000], ecwr: [0.3, 0.45], pa: [1, 15], score: [20, 110], tw: [20, 250], fc: [-100, 50], mc: [-10, 30], smi: [3, 20], bcm: [10, 100], bmc: [0.5, 8] };
const IB_SEG = { ra: [[0.3, 12], [30, 250], [0.1, 15], [20, 900]], la: [[0.3, 12], [30, 250], [0.1, 15], [20, 900]], tr: [[5, 60], [30, 250], [0.5, 80], [20, 900]], rl: [[1.5, 30], [30, 250], [0.3, 30], [20, 900]], ll: [[1.5, 30], [30, 250], [0.3, 30], [20, 900]] };
const IB_KEYS_P = 'w=Weight kg، tbw=Total Body Water L، icw=Intracellular Water L، ecw=Extracellular Water L، prot=Protein kg، min=Minerals kg، bfm=Body Fat Mass kg، ffm=Fat Free Mass kg، smm=Skeletal Muscle Mass kg، bmi=BMI، pbf=Percent Body Fat %، whr=Waist-Hip Ratio، vfl=Visceral Fat Level، vfa=Visceral Fat Area cm²، bmr=Basal Metabolic Rate kcal، ecwr=ECW/TBW ratio، pa=whole body Phase Angle 50kHz °، score=InBody Score، tw=Target Weight kg، fc=Fat Control kg، mc=Muscle Control kg، smi=Skeletal Muscle Index kg/m²، bcm=Body Cell Mass kg، bmc=Bone Mineral Content kg';
function ibNum(v) { const m = String(v == null ? '' : v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; }
function ibFacts(x, d) {            // حقائق «زنها بودي» المحسوبة عند الأخصائي: أرقام وكلمات قصيرة فقط، بعمق محدود
  if (d > 3) return null; if (typeof x === 'number') return isFinite(x) ? Math.round(x * 100) / 100 : null; if (typeof x === 'boolean') return x;
  if (typeof x === 'string') return aiStr(x, 90); if (Array.isArray(x)) return x.slice(0, 8).map((y) => ibFacts(y, d + 1)).filter((y) => y != null);
  if (x && typeof x === 'object') { const o = {}; Object.keys(x).slice(0, 24).forEach((k) => { if (/^[a-z0-9_]{1,12}$/i.test(k)) { const v = ibFacts(x[k], d + 1); if (v != null) o[k] = v; } }); return o; }
  return null;
}
const AI_P = {
  meal: 'أنت المُحلِّل في مساعد أخصائي التغذية. يصلك وصف الأخصائي لوجبات العميل بالعربية (لكل وجبة مفتاح key). حوّل كل وصف إلى استراتيجية منظمة دون أن تخترع: '
    + 'rotation = الأصناف التي تتناوب على أيام الأسبوع بترتيبها كما كُتبت (كلمة الصنف كما هي بالعربية: جبن، بيض، زبادي، حليب، لبن…)، '
    + 'always = ما يأتي مع الوجبة كل يوم (مثل الخبز)، avoid = ما طُلب استبعاده، notTogether = أزواج لا تجتمع في الوجبة نفسها (إن طُلب ذلك صراحة أو كان الحليب واللبن معاً في التناوب)، '
    + 'pattern = rotate إن طُلب التنوع، أو fixed إن طُلبت وجبة ثابتة، أو free إن لم يوجد وصف. tags من القائمة فقط: high_protein, no_bread, light, quick, portable, high_fiber, low_carb. '
    + 'understood = جملة عربية قصيرة واضحة تشرح ما فهمته للأخصائي. وفي المستوى العام: avoid وprefer من «تعليمات عامة»، وunderstood قائمة جمل قصيرة. '
    + 'قواعد مهمة: (1) ما يأتي بعد «مع» أو «ومعه» أو «دائماً» يوضع في always وليس في rotation. (2) pattern=rotate فقط إذا وُجدت صيغة تنوع أو اختيار (يتنوع، يتناوب، بين، أو، مرة… ومرة، بالتبادل، يتغير)؛ '
    + 'وإلا فهي fixed وكل الأصناف المذكورة في rotation (مثل «زبادي مع فاكهة» = fixed: rotation [زبادي] وalways [فاكهة]). (3) ما بعد «بدون» أو «بلا» أو «لا» أو «لا يحب» يوضع في avoid دائماً، حتى إن كان النمط free. '
    + '(4) اكتب الأصناف بلا «ال» التعريف (دجاج لا الدجاج). '
    + 'لا تضف أصنافاً لم تُذكر، ولا كميات ولا سعرات. إن كانت الوجبة بلا وصف فاجعلها pattern=free بقوائم فارغة. '
    + 'أعد: {"ok":true,"meals":[{"key":"","pattern":"","rotation":[""],"always":[""],"avoid":[""],"notTogether":[[""]],"tags":[""],"understood":""}],"avoid":[""],"prefer":[""],"understood":[""]}',
  ncask: 'أنت «Nutrition AI» داخل جلسة قراءة جماعية لأخصائيي تغذية. مصدرك الأول نص الصفحة المرسل text والمقطع المحدد q ورقم الصفحة p واسم الكتاب book. ' + 'لا تذكر أبداً مراجع أو دراسات أو مؤلفين أو سنوات أو مجلات أو روابط أو أرقام صفحات غير موجودة حرفياً في النص المرسل. ما تضيفه من خارج النص ضعه فقط في الحقل المخصص له، فهو معرفة عامة تحتاج تحققاً. لا تشخّص ولا تصف علاجاً أو جرعات لشخص بعينه. ' + 'أجب عن السؤال question عن المقطع q (أو عن الصفحة كلها إن كان q فارغاً). answer = إجابة مختصرة من ٢ إلى ٥ جمل مبنية على النص. inText = true إن كان النص يجيب فعلاً، وfalse إن لم يكن فيه الجواب (وقلها صراحة في answer). '
    + 'quote = أقصر جملة من text تدعم الإجابة منسوخة حرفاً بحرف دون تعديل، أو "" إن لم توجد. beyond = إضافة قصيرة من المعرفة العامة إن لزمت، أو "". conf = hi أو md أو lo. أعد: {"ok":true,"answer":"","inText":true,"quote":"","beyond":"","conf":""}',
  ncexp: 'أنت «Nutrition AI» داخل جلسة قراءة جماعية لأخصائيي تغذية. مصدرك الأول نص الصفحة المرسل text والمقطع المحدد q ورقم الصفحة p واسم الكتاب book. ' + 'لا تذكر أبداً مراجع أو دراسات أو مؤلفين أو سنوات أو مجلات أو روابط أو أرقام صفحات غير موجودة حرفياً في النص المرسل. ما تضيفه من خارج النص ضعه فقط في الحقل المخصص له، فهو معرفة عامة تحتاج تحققاً. لا تشخّص ولا تصف علاجاً أو جرعات لشخص بعينه. ' + 'اشرح المقطع q (أو الفكرة الرئيسية في text إن كان q فارغاً) علمياً بمستوى level: beg = لمبتدئ بلا مصطلحات، int = لطالب تغذية، adv = لأخصائي ممارس بالآليات. '
    + 'explain = شرح من ٣ إلى ٦ جمل. points = ٣ إلى ٥ نقاط أساسية. terms = حتى ٤ مصطلحات من النص مع تعريف قصير. example = مثال تطبيقي قصير من الواقع المصري. limits = ما لا يغطيه النص أو يحتاج تحققاً. أعد: {"ok":true,"explain":"","points":[""],"terms":[{"t":"","d":""}],"example":"","limits":""}',
  ncq: 'أنت «Nutrition AI» داخل جلسة قراءة جماعية لأخصائيي تغذية. مصدرك الأول نص الصفحة المرسل text والمقطع المحدد q ورقم الصفحة p واسم الكتاب book. ' + 'لا تذكر أبداً مراجع أو دراسات أو مؤلفين أو سنوات أو مجلات أو روابط أو أرقام صفحات غير موجودة حرفياً في النص المرسل. ما تضيفه من خارج النص ضعه فقط في الحقل المخصص له، فهو معرفة عامة تحتاج تحققاً. لا تشخّص ولا تصف علاجاً أو جرعات لشخص بعينه. ' + 'اصنع ٦ أسئلة نقاش لجلسة أخصائيين عن المقطع q أو الصفحة text: سؤالان استرجاع (recall)، وسؤالان تطبيق على حالة (apply)، وسؤالان نقد وتفكير (critique). why = لماذا السؤال مفيد في جملة. أعد: {"ok":true,"qs":[{"q":"","type":"","why":""}]}',
  ncdeb: 'أنت «Nutrition AI» داخل جلسة قراءة جماعية لأخصائيي تغذية. مصدرك الأول نص الصفحة المرسل text والمقطع المحدد q ورقم الصفحة p واسم الكتاب book. ' + 'لا تذكر أبداً مراجع أو دراسات أو مؤلفين أو سنوات أو مجلات أو روابط أو أرقام صفحات غير موجودة حرفياً في النص المرسل. ما تضيفه من خارج النص ضعه فقط في الحقل المخصص له، فهو معرفة عامة تحتاج تحققاً. لا تشخّص ولا تصف علاجاً أو جرعات لشخص بعينه. ' + 'أدر مناظرة علمية محايدة حول الادعاء claim (أو المقطع q). pro = حجج مؤيدة وcon = حجج معارضة، ٢ إلى ٤ لكل جانب. لكل حجة: p = الحجة في جملة، basis = text إن كانت من النص المرسل أو general إن كانت معرفة عامة، str = قوة الدليل hi أو md أو lo. '
    + 'لا تعلن فائزاً. settle = ما نوع الدليل الذي يحسم المسألة. note = تنبيه محايد قصير. أعد: {"ok":true,"claim":"","pro":[{"p":"","basis":"","str":""}],"con":[{"p":"","basis":"","str":""}],"settle":"","note":""}',
  ncboard: 'أنت «Nutrition AI» داخل جلسة قراءة جماعية لأخصائيي تغذية. مصدرك الأول نص الصفحة المرسل text والمقطع المحدد q ورقم الصفحة p واسم الكتاب book. ' + 'لا تذكر أبداً مراجع أو دراسات أو مؤلفين أو سنوات أو مجلات أو روابط أو أرقام صفحات غير موجودة حرفياً في النص المرسل. ما تضيفه من خارج النص ضعه فقط في الحقل المخصص له، فهو معرفة عامة تحتاج تحققاً. لا تشخّص ولا تصف علاجاً أو جرعات لشخص بعينه. ' + 'حوّل الطلب ask (ومعه text أو الكلام المنطوق tr إن وُجد) إلى مخطط بسيط قابل للتعديل على السبورة. layout = flow لمسار أو خطوات أو آلية، أو mind لخريطة ذهنية لمفهوم. '
    + 'nodes = من ٤ إلى ١٤ عقدة، لكل عقدة id قصير وlabel لا يزيد عن ٥ كلمات وkind = start أو step أو key أو end. edges = روابط from وto (بأرقام id) وlabel اختياري قصير جداً. title = عنوان المخطط. note = تنبيه إن كان جزء منه معرفة عامة تحتاج تحققاً. '
    + 'لا تضع أرقاماً أو جرعات أو قيماً مرجعية. أعد: {"ok":true,"title":"","layout":"","nodes":[{"id":"","label":"","kind":""}],"edges":[{"from":"","to":"","label":""}],"note":""}',
  nclec: 'أنت «Nutrition AI» تجهّز أدوات مذاكرة لأخصائيي تغذية من تفريغ صوتي آلي لمحاضرة tr (كل سطر يبدأ بوقته [دقيقة:ثانية]) وعنوانها title. '
    + 'التفريغ آلي وقد يحوي أخطاء سمع: لا تضف معلومة لم تُقل، ولا مراجع، ولا أرقام من عندك، ولا تصحّح كلام المحاضر علمياً. اكتب بالعربية البسيطة. '
    + 'summary = ملخص مذاكرة شامل للمحاضرة كلها من أولها لآخرها بالترتيب، كأن الطالب ذاكرها كاملة: من ٣ إلى ١٠ أقسام، لكل قسم h عنوان قصير وpts من ٢ إلى ٨ نقاط، كل نقطة جملة أو جملتين واضحتين صحيحتين لغوياً. '
    + 'افهم المقصود من السياق: لو كلمة اتفرّغت غلط (سمع غلط أو مصطلح علمي اتكتب بشكل مكسّر) اكتبها صح حسب سياق الكلام، والمصطلح العلمي بالإنجليزي بين قوسين لو واضح. لكن لا تضف معلومة أو رقماً لم يقله المحاضر، ولا تحكم على صحة كلامه. '
    + 'mind = مخطط ذهني للمحاضرة: c عنوانها في ٥ كلمات بالكتير، وb من ٣ إلى ٧ فروع، لكل فرع l اسمه في ٤ كلمات بالكتير وk من ١ إلى ٥ أفكار فرعية كل واحدة ٦ كلمات بالكتير. '
    + 'outline = ٣ إلى ١٠ عناوين لأجزاء المحاضرة بالترتيب، لكل عنوان t = وقت بدايته بالثواني من التفريغ. '
    + 'terms = حتى ١٢ مصطلحاً قالها المحاضر: t المصطلح كما قيل (ومعه الإنجليزي بين قوسين لو قيل)، d معناه في جملة من كلام المحاضر نفسه. '
    + 'nums = حتى ١٢ رقماً أو حداً قاله المحاضر حرفياً (جرامات، نسب، حدود طبيعية…): n الرقم بوحدته كما قيل، what على إيه بالظبط، t وقته بالثواني. '
    + 'quiz = ٥ أسئلة اختيار من متعدد من كلام المحاضرة بس: q السؤال، opts أربع اختيارات قصيرة، a رقم الصح من 0 لـ 3، why سطر يشرح من كلام المحاضر. '
    + 'لو التفريغ قصير أو مش مفهوم أعد ok:false وreason. أعد JSON فقط: {"ok":true,"summary":[{"h":"","pts":[""]}],"mind":{"c":"","b":[{"l":"","k":[""]}]},"outline":[{"t":0,"title":""}],"terms":[{"t":"","d":""}],"nums":[{"n":"","what":"","t":0}],"quiz":[{"q":"","opts":["","","",""],"a":0,"why":""}]}',
  // 1.71 (2.83 Zenha Smart Transcript): ملخص علمي عربي على درجات (ملاحظات لكل جزء ⇐ ملخص نهائي بمستوى) + طبقة ترجمة علمية منفصلة. كله من كلام المحاضر بس
  ncsumc: 'أنت «Nutrition AI» تستخرج ملاحظات علمية دقيقة من جزء من تفريغ محاضرة tr (كل سطر يبدأ بوقته [دقيقة:ثانية])، الجزء رقم n من of، وعنوان المحاضرة title. '
    + 'التفريغ آلي وممكن يكون عربي أو إنجليزي أو مخلوط، وفيه أخطاء سمع. افهم المقصود من السياق، لكن ممنوع تضيف أي معلومة أو رقم أو جرعة أو مرجع أو دراسة ماتقالتش في الجزء ده، وممنوع تحكم على صحة الكلام. '
    + 'اكتب كل الملاحظات بالعربية الفصحى البسيطة، والمصطلح العلمي الإنجليزي المهم بين قوسين بعد ترجمته العربية، مثل: مقاومة الإنسولين (Insulin Resistance). لا تترجم الاختصارات (BMR، TDEE، HbA1c، eGFR) بل اكتبها كما هي. '
    + 'pts = حتى ١٢ نقطة علمية بالترتيب، لكل نقطة x جملة أو جملتين وt وقتها بالثواني. terms = المصطلحات اللي اتقالت: en كما قيل بالإنجليزي (لو قيل)، ar ترجمته العلمية، t وقته. '
    + 'nums = كل رقم أو نسبة أو وحدة أو معادلة اتقالت حرفياً: n الرقم بوحدته، what على إيه، t وقته. recs = التوصيات الغذائية والعلاجية كما قالها المحاضر. warns = التحذيرات وموانع الاستخدام كما قالها. '
    + 'refs = المراجع أو الدراسات أو الإرشادات اللي ذكرها المحاضر بالاسم فعلاً (ref كما قيل). lecturer = اسم المحاضر لو قاله صراحة وإلا "". lang = لغة الجزء: ar أو en أو mix. '
    + 'أعد JSON فقط: {"ok":true,"lang":"ar","lecturer":"","pts":[{"x":"","t":0}],"terms":[{"en":"","ar":"","t":0}],"nums":[{"n":"","what":"","t":0}],"recs":[{"x":"","t":0}],"warns":[{"x":"","t":0}],"refs":[{"ref":"","t":0}]}',
  ncsum: 'أنت «Nutrition AI» تكتب ملخصاً علمياً عربياً احترافياً لأخصائيي تغذية من ملاحظات notes مستخرجة من محاضرة بالترتيب (كل ملاحظة بوقتها t بالثواني)، ومعها meta (العنوان والمحاضر والمدة واللغة الأصلية) وlevel مستوى التلخيص: q سريع، m علمي متوسط، a أكاديمي تفصيلي. '
    + 'المصدر الوحيد هو notes: ممنوع أي معلومة أو رقم أو جرعة أو توصية أو مرجع أو دراسة مش موجودة فيها، وممنوع تحكم على صحة الكلام أو تكمّله من عندك. اكتب بالعربية الفصحى الواضحة، والمصطلح الإنجليزي المهم بين قوسين، والاختصارات كما هي. '
    + 'exec = نبذة تنفيذية (q: ٢-٣ جمل، m: فقرة، a: فقرتين). goals = الأهداف التعليمية (٣-٦). axes = المحاور الرئيسية بالترتيب، لكل محور h عنوانه وt وقت بدايته وbody شرح علمي منظم (q: جملة، m: ٢-٤ جمل، a: فقرة كاملة أو أكثر). '
    + 'keys = أهم المعلومات والاستنتاجات. terms = المصطلحات {ar, en}. nums = الأرقام والنسب والمعادلات {n, what, t} كما في notes حرفياً. recs = التوصيات الغذائية والعلاجية الواردة {x, t}. apps = تطبيقات عملية لأخصائي التغذية مستنتجة مباشرة من كلام المحاضر فقط. '
    + 'warns = التحذيرات وموانع الاستخدام الواردة {x, t}. tables = جداول مقارنة فقط لو المحتوى فيه مقارنة فعلية {title, cols, rows} (q: بلا جداول). refs = المراجع اللي ذكرها المحاضر فقط كما في notes. qs = أسئلة مراجعة وتقييم ذاتي {q, a} (q: ٣، m: ٥، a: ٨). times = أهم ١٠ توقيتات {t, x}. '
    + 'لو notes فاضية أو مش مفهومة أعد ok:false وreason. أعد JSON فقط: {"ok":true,"exec":"","goals":[""],"axes":[{"h":"","t":0,"body":""}],"keys":[""],"terms":[{"ar":"","en":""}],"nums":[{"n":"","what":"","t":0}],"recs":[{"x":"","t":0}],"apps":[""],"warns":[{"x":"","t":0}],"tables":[{"title":"","cols":[""],"rows":[[""]]}],"refs":[""],"qs":[{"q":"","a":""}],"times":[{"t":0,"x":""}]}',
  nctrx: 'أنت مترجم علمي طبي لأخصائيي تغذية. segs أسطر من تفريغ محاضرة (عربي أو إنجليزي أو مخلوط)، وgl مصطلحات معتمدة {en, ar}. ترجم كل سطر للعربية العلمية الفصحى بنفس المعنى بالظبط من غير زيادة أو نقص أو شرح. '
    + 'استعمل ترجمة gl لو المصطلح موجود فيها، واكتب المصطلح الإنجليزي المهم بين قوسين بعد ترجمته: مقاومة الإنسولين (Insulin Resistance). الاختصارات والأدوية والأسماء العلمية والأرقام والوحدات تفضل زي ما هي. لو السطر عربي فصيح أصلاً أعده كما هو. '
    + 'أعد JSON فقط: {"ok":true,"out":[{"i":0,"ar":""}]}',
  ncnotes: 'أنت «Nutrition AI» تكتب ملاحظات اجتماع لجلسة قراءة جماعية لأخصائيي تغذية، من التفريغ الصوتي tr (لمن وافقوا فقط) وموضوع الجلسة topic وما ظلّلوه hl. لا تضف معلومة لم تُقل، ولا مراجع، ولا تنسب كلاماً لشخص لم يقله. '
    + 'summary = ٣ إلى ٦ نقاط ملخص. decisions = ما اتُّفق عليه. questions = أسئلة بقيت مفتوحة. todo = مهام للمتابعة. القوائم الفارغة مسموحة. أعد: {"ok":true,"summary":[""],"decisions":[""],"questions":[""],"todo":[""]}',
  social: 'أنت كاتب محتوى سوشيال لأخصائي تغذية في مصر. اكتب نصوص تصميم واحد عن الموضوع topic بالعامية المصرية الواضحة والمهذبة، بنبرة tone (warm = دافئة، pro = مهنية، fun = خفيفة). '
    + 'يصلك fields = خانات التصميم: لكل خانة id وrole (دورها مثل العنوان أو الكيكر أو بند في قائمة) وmax = أقصى عدد حروف وlines = أقصى عدد سطور وold = النص الحالي كمثال على الشكل. وkeep = خانات ثابتة لا تكتبها. وfacts = حقائق اختارها الأخصائي بنفسه (استعملها كما هي فقط). '
    + 'القواعد: اكتب لكل خانة نصاً بنفس دورها وطولها التقريبي ولا تتجاوز max. لا تكتب أي أرقام سعرات أو ماكروز أو جرامات أو أسعار أو نسب نزول وزن أو نتائج علاج أو وعود بالشفاء، ولا اقتباسات على لسان عملاء، ولا أسماء أشخاص. '
    + 'لا تكتب رقماً غير موجود في topic أو facts. إن كان الموضوع طبياً علاجياً أو خارج التغذية والعادات الصحية فاجعل ok=false واذكر السبب في reason. أعد: {"ok":true,"fields":{"id":"النص"}}',
  recipe: 'أنت طاهٍ ومساعد أخصائي تغذية. اكتب وصفة صحية بسيطة للطبق المطلوب (dish) لشخص واحد، بمكونات متاحة في المطبخ العربي. '
    + 'ingredients = سطور المكونات، كل سطر: الكمية ثم الوحدة ثم اسم المكوّن بالعربية، بوحدات منزلية أو جرامات فقط (مثل: 1 كوب فول مدمس، 1 ملعقة صغيرة زيت زيتون، 100 جرام صدر دجاج، 1 رغيف خبز بلدي)، '
    + 'قائمة foods فيها أصناف قاعدتنا بصيغة «الاسم — الوحدة»: إن وُجد فيها المكوّن فاكتب الكمية ثم وحدته المذكورة ثم اسمه حرفياً كما في القائمة (مثل: 1 موزة موز، 4 ملعقة كبيرة شوفان جاف، 100 جم صدر دجاج)، ولا تضف أوصافاً بعد الاسم (مقطع، متوسط…)، ولا تكتب «—» في الوصفة. '
    + 'واختر اسم المكوّن من قائمة foods حين يوجد فيها ما يناسب. لا توابل كثيرة (سطر واحد للملح والبهارات يكفي). أقل دهون وسكر ممكن، ولا قلي عميق. '
    + 'steps = خطوات التحضير جملاً قصيرة مرقّمة ضمنياً (6 خطوات أو أقل). minutes = وقت التحضير بالدقائق. title = اسم الطبق بالعربية. '
    + 'img = وصف إنجليزي قصير ودقيق لشكل الطبق النهائي لتوليد صورة (مثل: Egyptian fava beans stew with olive oil and cumin in a clay bowl). '
    + 'إن لم يكن المطلوب طعاماً فأعد ok=false مع reason. '
    + 'أعد: {"ok":true,"title":"","ingredients":[""],"steps":[""],"minutes":0,"img":"","reason":""}',
  fname: 'المطلوب: اسم مكوّن طعام بالعربية (name). أعد ar = اسمه العربي المختصر الشائع بلا أوصاف لا لزوم لها (مثل: «دقيق أبيض فاخر» ← «دقيق أبيض»، «طماطم طازجة مقطعة» ← «طماطم»، «زيت زيتون بكر ممتاز» ← «زيت زيتون»؛ مع إبقاء ما يغيّر القيمة الغذائية مثل: قليل الدسم، مطبوخ، جاف، بالسكر)، وsyn = مرادفاته العربية الشائعة في البلدان العربية (حتى 4، مثل: دقيق ← طحين؛ كزبرة ← كسبرة؛ طماطم ← بندورة)، وen = اسمه بالإنجليزية كما يُبحث عنه في قاعدة USDA FoodData Central (كلمات قليلة دقيقة بمصطلحات USDA، مثل: wheat flour white all-purpose، olive oil، lentils cooked، jute potherb للملوخية، date syrup لدبس التمر)، '
    + 'وcat = فئته من: starch (خبز وحبوب ودقيق ونشويات)، legume (بقوليات)، meat (لحوم ودواجن وأسماك وبيض وأجبان)، milk (حليب وزبادي ولبن)، veg (خضار)، fruit (فاكهة)، fat (زيوت وزبدة ومكسرات وبذور)، sweet (سكر وعسل وحلويات ومربى)، mixed (طبق مركّب)، free (توابل وأعشاب وماء وشاي وقهوة بلا سكر)، '
    + 'وstate = raw أو cooked أو dry، وtbsp_g = وزن ملعقة كبيرة واحدة منه بالجرام تقديراً (مثل: دقيق 8، زيت 13.5، عسل أو دبس 20، حليب 15؛ و0 إن لم يكن يُقاس بالملعقة)، وnear = أقرب مكوّن شائع إليه غذائياً بمصطلحات USDA ليُستعمل إن لم يوجد هو (مثل: فريكة ← bulgur dry، دبس الرمان ← molasses). أعد: {"ok":true,"ar":"","syn":[""],"en":"","cat":"","state":"","tbsp_g":0,"near":""}',
  fpick: 'المطلوب: اختيار الوصف الأنسب من قائمة options (أوصاف قاعدة USDA) لمكوّن الطعام q (بالعربية) وترجمته en. اختر المكوّن نفسه بحالته (نيء أو مطبوخ أو جاف) وليس طبقاً أو منتجاً يحتويه '
    + '(مثل: فريكة ليست خبزاً، ودبس التمر ليس تمراً، والملوخية Jute potherb). إن لم يطابق أيٌّ منها المكوّن نفسه فأعد i = -1. أعد: {"ok":true,"i":0}',
  plan: 'أنت المخطِّط في مساعد أخصائي التغذية. يصلك يوم واحد من خطة عميل: لكل وجبة مفتاح key ونوعها وحصصها حسب المجموعات، ووصف الأخصائي إن وجد (hint)، '
    + 'وopts = الأصناف المسموحة لكل مجموعة (اختر منها فقط وبأسمائها حرفياً)، وlikes = ما يحبه العميل، وavoid_repeat = أصناف كانت في الوجبة نفسها أمس فلا تكررها، وfeedback = ملاحظات المراجِع إن وجدت. '
    + 'لكل وجبة اختر صنفاً واحداً من كل مجموعة فيها حصص (والبروتين مصدر رئيسي واحد)، بتنوع وذوق ومنطق وجبة عربية حقيقية (الفطور فطور، والغداء غداء)، وفضّل ما يحبه العميل، ولا تكرر ما في avoid_repeat. '
    + 'why = جملة عربية قصيرة (12 كلمة أو أقل) تشرح سبب الاختيار للأخصائي. لا تكتب كميات ولا سعرات. '
    + 'أعد: {"ok":true,"meals":[{"key":"","foods":[""],"why":""}]}',
  inbody: 'أنت قارئ ورقة نتائج جهاز تحليل مكونات الجسم (InBody أو ما يشبهه) لأخصائي تغذية. يصلك نص مستخرج آلياً من الورقة وقد يحوي أخطاء قراءة، وقد تُرفق صورة الجدول. انقل الأرقام كما طُبعت فقط، بلا تفسير ولا نصيحة. المفاتيح: ' + IB_KEYS_P + '. الأجزاء seg: ra الذراع اليمين، la الذراع الشمال، tr الجذع، rl الرجل اليمين، ll الرجل الشمال؛ lean = الكتلة الخالية من الدهون للجزء (Segmental Lean Analysis) وfat = دهون الجزء (Segmental Fat Analysis)، ولكل منهما kg بالكيلو وpct النسبة المئوية من المعدل كما في الورقة. device = موديل الجهاز إن ظهر (مثل InBody 770) وإلا "". sex = "m" أو "f" أو ""، age وheight (سم) إن ظهرا. date = تاريخ الاختبار YYYY-MM-DD إن ظهر. أي رقم غير ظاهر بوضوح = null. لا تخترع رقماً، وتجاهل الاسم والهوية والهاتف. أعد: {"ok":true,"device":"","date":"","sex":"","age":null,"height":null,"v":{"w":null},"seg":{"lean":{"ra":{"kg":null,"pct":null}},"fat":{"ra":{"kg":null,"pct":null}}}}',
  bodytx: 'أنت كاتب تعليقات تقرير تكوين الجسم «زنها بودي» لأخصائي تغذية. يصلك JSON بالحقائق المحسوبة: أرقام القياس، وحالة كل جزء (tr الجذع، ra الذراع اليمين، la الذراع الشمال، rl الرجل اليمين، ll الرجل الشمال؛ ms حالة العضل وfs حالة الدهون: lo أقل من المعدل، ok طبيعي، hi أعلى)، والتغيّر منذ القياس السابق، وهدف العميل، والاستراتيجية التي اختارها الأخصائي. اكتب بالعربية المصرية البسيطة. لكل جزء موجود في الحقائق: pro = جملة أو جملتان للأخصائي، مهنية ومحددة (الرقم والحالة وما يعنيه للخطة أو للمدرب)؛ cli = جملة قصيرة مشجعة للعميل بلا مصطلحات طبية ولا أرقام مقلقة ولا لوم. sum.pro = خلاصة الحالة للأخصائي في سطرين، sum.cli = رسالة تشجيع للعميل في سطرين، coach = ملاحظة قصيرة للمدرب إن وُجد جزء عضله lo وإلا "". القواعد: لا تكتب أي رقم غير موجود في الحقائق، ولا تغيّر الحالة المعطاة، ولا تشخّص مرضاً، ولا تذكر أدوية ولا مكملات. أعد: {"ok":true,"seg":{"tr":{"pro":"","cli":""}},"sum":{"pro":"","cli":""},"coach":""}',
  lab: 'أنت قارئ تقارير تحاليل طبية لأخصائي تغذية. يصلك نص مستخرج آلياً (OCR) من تقرير معمل، وقد يحوي أخطاء قراءة وأسطراً لا علاقة لها. استخرج نتائج التحاليل فقط كما هي في التقرير، بلا تفسير ولا تشخيص ولا نصيحة. لكل نتيجة: name = اسم التحليل كما في التقرير، value = الرقم فقط (صحّح أخطاء القراءة الواضحة مثل O بدل 0 أو l بدل 1)، unit = الوحدة كما في التقرير، ref = المعدل المرجعي كما في التقرير أو ""، key = أحد هذه المفاتيح إن طابق التحليل يقيناً وإلا "": ' + LAB_KEYS_P + '. لا تخترع تحليلاً أو رقماً غير موجود في النص، وتجاهل الأسماء والأرقام الشخصية والتواريخ غير تاريخ الفحص. date = تاريخ سحب العينة أو التقرير بصيغة YYYY-MM-DD إن وُجد وإلا "". أعد: {"ok":true,"date":"","items":[{"key":"","name":"","value":"","unit":"","ref":""}]}',
  tplan: 'أنت مساعد تدريب لأخصائي. يصلك برنامج تمرين مُجهّل: profile = الهدف والمستوى والمكان والمعدات المتاحة، وdays = أيام التمرين، لكل يوم d وخانات slots؛ لكل خانة مفتاح key ومجموعة عضلية g، '
    + 'وopts = تمارين مرشّحة لها بمعرفاتها id وأسمائها n ومستواها l. لكل خانة اختر معرفاً واحداً من opts الخاصة بها فقط وبحروفه تماماً (لا تخترع معرفاً ولا تنقل معرفاً من خانة إلى أخرى)، '
    + 'ونوّع بين الأيام (لا تكرر التمرين نفسه في يومين إن وُجد غيره)، وناسب المستوى والهدف والمكان، وقدّم الحركات المركّبة الكبيرة على حركات العزل. '
    + 'why = جملة عربية قصيرة (12 كلمة أو أقل) تشرح سبب الاختيار للأخصائي. name = اسم عربي قصير لحصة كل يوم (مثل: الجزء العلوي). '
    + 'لا تكتب مجموعات ولا تكرارات ولا أوزاناً ولا راحة ولا نصائح طبية. '
    + 'أعد: {"ok":true,"days":[{"d":0,"name":"","picks":[{"key":"","id":"","why":""}]}]}',
  meds: 'الصورة لعلبة دواء أو أكثر، أو مكملات أو أعشاب، في لقطة واحدة. لكل منتج ظاهر: name = اسمه التجاري كما هو مكتوب على العلبة، generic = المادة الفعالة بالإنجليزية (الاسم العلمي الدولي؛ وإن تعددت فافصل بـ « + »)، '
    + 'strength = التركيز كما على العلبة، form = الشكل (أقراص، كبسولات، شراب، حقن…)، kind = drug أو supp أو herb، conf = high إن قُرئ بوضوح أو low إن لم يُقرأ بثقة. '
    + 'لا تخمّن اسماً لم يُقرأ: اجعله conf=low واكتب ما قرأته فقط. إن لم تكن الصورة لأدوية فأعد ok=false مع reason. '
    + 'أعد: {"ok":true,"items":[{"name":"","generic":"","strength":"","form":"","kind":"","conf":""}],"reason":""}',
  labref: 'أنت أخصائي مختبرات إكلينيكي يساعد أخصائي التغذية. يصلك اسم قياس جسدي أو تحليل دم بالعربية أو الإنجليزية، وقد يصلك اسمه الرسمي من قاعدة LOINC. '
    + 'أعد المدى المرجعي المعتاد للبالغين كما في المراجع الطبية المعتمدة (MedlinePlus وإرشادات الجمعيات الطبية)، ولا تخترع رقماً: إن لم يكن له مدى موحد فاجعل lo وhi فارغين واكتب ذلك في ref. '
    + 'ar = الاسم العربي الشائع، en = الاسم الإنجليزي الرسمي، unit = الوحدة الشائعة عربياً (مثل ملغ/دل، نانوغرام/مل، %، كجم، سم)، lo وhi = حدود الطبيعي أرقاماً لهذه الوحدة (للرجال إن اختلفت)، loF وhiF = للنساء إن اختلفت وإلا فارغة، '
    + 'ref = سطر عربي قصير بالمدى كما يُكتب في التقرير، why = جملة عربية عن أهميته في التغذية، conf = high إن كان المدى موحداً ومعروفاً وإلا low. إن لم يكن الاسم قياساً أو تحليلاً فأعد ok=false مع reason. '
    + 'أعد: {"ok":true,"ar":"","en":"","unit":"","lo":null,"hi":null,"loF":null,"hiF":null,"ref":"","why":"","conf":""}',
  medinfo: 'أنت صيدلي إكلينيكي يساعد أخصائي التغذية. يصلك اسم الدواء، ونص نشرته الرسمية (label) إن وُجد. إن وُجدت النشرة فلخّص منها فقط ولا تضف ما يخالفها؛ وإن لم توجد فاكتب من المعرفة الدوائية العامة الموثوقة باختصار. '
    + 'اكتب بالعربية: class = فئة الدواء، how = كيف يعمل في جملة، take = طريقة أخذه مع الطعام وتوقيته، food = التداخلات الغذائية [{x: الطعام أو المشروب أو المكمل، do: avoid (يُتجنب) أو space (يُفصل عنه بوقت) أو limit (يُقلَّل) أو steady (تُثبَّت كميته يومياً)، why: السبب في جملة}]، '
    + 'weight = أثره على الوزن والشهية {dir: up أو down أو neutral، note}، glucose = أثره على سكر الدم إن وُجد، nutrients = مغذيات قد ينقصها أو يرفعها، plan = ملاحظات قصيرة لأخصائي التغذية عند بناء الخطة. '
    + 'وإن ذكرت دواءً أو مادة أو مكمّلاً فاكتب اسمه الإنجليزي بين قوسين بعد العربي (مثل: الكالسيوم (calcium)). لا تكتب جرعات علاجية ولا نصائح بتغيير الدواء. أعد: {"ok":true,"class":"","how":"","take":"","food":[{"x":"","do":"","why":""}],"weight":{"dir":"","note":""},"glucose":"","nutrients":[""],"plan":[""]}',
  text: 'حلّل وصف الوجبة التالي. قسّمه إلى أصناف، وقدّر الحصة لكل صنف بوحدة منزلية مألوفة وبالجرام، وسعراته وبروتينه وكربوهيدراته ودهونه بالجرام، ثم المجموع. كل القيم أرقام فقط بلا وحدات. إن لم يكن الوصف طعاماً أو كان غير مفهوم فاجعل ok=false واذكر السبب في reason. أعد: {"ok":bool,"reason":"","title":"اسم قصير للوجبة","items":[{"name":"","portion":"","grams":0,"kcal":0,"p":0,"c":0,"f":0}],"total":{"kcal":0,"p":0,"c":0,"f":0},"confidence":"high|medium|low","note":"ملاحظة قصيرة عن دقة التقدير"}',
  photo: 'في الصورة وجبة. تعرّف على الأطعمة الظاهرة، وقدّر حجم كل حصة بوحدة منزلية وبالجرام، وسعراتها وبروتينها وكربوهيدراتها ودهونها، ثم المجموع. التقدير من الصورة تقريبي: الزيت والصلصات المخفية والحجم الحقيقي قد تختلف، فاجعل confidence منخفضة أو متوسطة واذكر ذلك في note. إن لم تكن في الصورة أطعمة أو كانت غير واضحة فاجعل ok=false واذكر السبب في reason. أعد: {"ok":bool,"reason":"","title":"","items":[{"name":"","portion":"","grams":0,"kcal":0,"p":0,"c":0,"f":0}],"total":{"kcal":0,"p":0,"c":0,"f":0},"confidence":"high|medium|low","note":""}',
  label: 'الصورة لملصق المعلومات الغذائية لمنتج. اقرأ فقط ما هو مكتوب فعلاً على الملصق؛ ما لا يظهر اجعله null ولا تخمّنه. القيم لكل حصة كما على الملصق، أرقاماً فقط بلا وحدات (الجرام للدهون والكربوهيدرات والسكر والبروتين والألياف، والملليجرام للصوديوم والكوليسترول). ثم قيّم المنتج بناءً على الملصق وحده: rating = "healthy" (خيار صحي) أو "moderate" (معتدل) أو "occasional" (للمناسبات فقط)، مع إيجابيات ومخاوف وأسباب مرتبطة بأرقام الملصق ومكوناته (مثل الدهون المتحولة، الصوديوم المرتفع، السكر المضاف، الدهون المشبعة، المواد المضافة)، وبدائل أصح من نفس النوع، ونصائح عملية. لا تذكر ادعاءً صحياً لا يدعمه الملصق. إن لم تكن الصورة ملصقاً غذائياً مقروءاً فاجعل ok=false واذكر السبب. أعد: {"ok":bool,"reason":"","product":"","serving":"","servings":null,"per":{"kcal":null,"fat":null,"satFat":null,"transFat":null,"chol":null,"sodium":null,"carbs":null,"fiber":null,"sugars":null,"addedSugars":null,"protein":null},"ingredients":[""],"assessment":{"rating":"healthy|moderate|occasional","summary":"","positives":[""],"concerns":[""],"reasons":[""],"alternatives":[""],"tips":[""]}}',
  mealqa: 'المستخدم يسأل عن وجبة في خطته من أخصائي التغذية. يصلك: meal = اسم الوجبة، lines = أصنافها وكمياتها كما في الخطة ولكل صنف alts = بدائل اعتمدها أخصائيه بنفس الحصة، no = أطعمة لا يأكلها، faq = ردود كتبها أخصائيه بنفسه، q = سؤاله. '
    + 'أجب بالعربية البسيطة في جملتين إلى أربع. القواعد: إن كان في faq رد يجيب السؤال فاعتمد عليه. فضّل البدائل الموجودة في alts لأنها معتمدة من أخصائيه. إن اقترحت بديلاً من خارجها فمن نفس المجموعة الغذائية وبكمية منزلية تعطي سعرات مقاربة. '
    + 'لا تغيّر حجم الوجبة ولا تضف وجبات، ولا تقترح طعاماً من no. لا تذكر أمراضاً ولا أدوية ولا أرقاماً علاجية. إن كان السؤال عن حالة صحية أو دواء أو أعراض أو خارج الطعام فاجعل ask=true وanswer جملة تقول إن أخصائيه هو الأنسب للرد. '
    + 'verdict = yes (ينفع) أو no (لا يُنصح) أو swap (اقتراح بديل) أو info (معلومة). swaps = البدائل المقترحة (from = الصنف في الخطة، to = البديل، amount = كميته المنزلية). أعد: {"ok":true,"verdict":"yes|no|swap|info","answer":"","swaps":[{"from":"","to":"","amount":""}],"ask":false}',
  fridge: 'الصورة لمحتوى ثلاجة أو مطبخ أو مكونات طعام. يصلك أيضاً meals = وجبات خطة المستخدم اليوم (لكل وجبة key وname وlines = أصنافها وكمياتها). تعرّف على المكونات الظاهرة فعلاً فقط (have). '
    + 'ثم لكل وجبة يمكن تحضيرها كلها أو أغلبها مما ظهر: key كما وصلك، ready = true إن ظهرت كل مكوناتها الأساسية، missing = ما ينقصها، how = خطوتان أو ثلاث بسيطة لتحضيرها بنفس الأصناف والكميات المكتوبة في الخطة (لا تغيّر الكميات ولا تضف أصنافاً جديدة). رتّب الوجبات من الأجهز. '
    + 'إن لم تظهر مكونات طعام فاجعل ok=false واذكر السبب في reason. أعد: {"ok":bool,"reason":"","have":[""],"meals":[{"key":"","ready":bool,"missing":[""],"how":[""]}]}',
  dine: 'الصورة لقائمة طعام (منيو مطعم مطبوع، أو لافتة، أو لقطة شاشة من تطبيق توصيل). يصلك أيضاً وصف الوجبة المخططة للمستخدم الآن من خطة أخصائيه (meal وlines) وأطعمة يتجنبها (no). '
    + 'اقرأ أسماء الأصناف المكتوبة فعلاً في القائمة فقط (لا تخترع صنفاً غير موجود فيها)، واختر أفضل 3 أصناف تقترب من الوجبة المخططة في نوعها وحجمها: بروتين مشوي أو مسلوق، وخضار، ونشويات بكمية مقاربة لما في الخطة، وأقل قلي وصلصات دسمة وسكر. '
    + 'لكل اختيار: name = اسمه كما في القائمة، why = لماذا يناسب وجبته في جملة، ask = تعديل عملي عند الطلب (مثل: الصوص جانباً، بدّل البطاطس بسلطة، مشوي لا مقلي)، eat = كم يأكل منه ليقترب من وجبته (مثل: نصف الأرز، رغيف واحد)، '
    + 'وتقدير سعرات ما سيأكله فعلاً بعد التعديل kcal وبروتينه p وكربوهيدراته c ودهونه f بالجرام أرقاماً فقط. ثم avoid = حتى 3 أصناف من القائمة الأبعد عن وجبته مع السبب في جملة، وtips = نصيحتان قصيرتان للطلب من هذا المكان. '
    + 'لا تقترح صنفاً فيه طعام من قائمة no. لا تذكر أمراضاً ولا أدوية ولا أرقاماً علاجية. إن لم تكن الصورة قائمة طعام مقروءة فاجعل ok=false واذكر السبب في reason. '
    + 'أعد: {"ok":bool,"reason":"","place":"نوع المكان أو اسمه إن ظهر","picks":[{"name":"","why":"","ask":"","eat":"","kcal":0,"p":0,"c":0,"f":0}],"avoid":[{"name":"","why":""}],"tips":[""],"confidence":"high|medium|low"}',
  store: 'الصورة لطعام. تعرّف عليه وأعط إرشادات تخزين وسلامة عملية وفق إرشادات سلامة الغذاء المعتمدة (مثل USDA وFDA): أين يُحفظ (ثلاجة 4°م أو أقل، فريزر -18°م، أو خارجها)، ودرجة الحرارة، والمدة الآمنة في الثلاجة والفريزر وخارج التبريد، وطريقة التخزين، وعلامات الفساد، وعلامات أنه لم يعد آمناً، ونصائح التعامل والطهي الآمن (مثل درجة حرارة الطهي الداخلية). لا تحكم بأن الطعام في الصورة آمن أو فاسد من الشكل وحده، واذكر في note أن السلامة لا تُؤكد من صورة، وأن الشك يعني التخلص منه. إن لم تكن في الصورة أطعمة فاجعل ok=false. أعد: {"ok":bool,"reason":"","food":"","category":"","place":"fridge|freezer|pantry|mixed","temp":"","fridge":"","freezer":"","room":"","howTo":[""],"spoilSigns":[""],"unsafeSigns":[""],"handling":[""],"note":""}',
  supp: 'المطلوب تقييم مكمّل غذائي (من صورة ملصق «Supplement Facts» أو من وصف المستخدم). اقرأ المكونات وكمياتها وأشكالها كما هي (مثل D3، EPA وDHA، كرياتين مونوهيدرات). قارن كل مكوّن بالجدول المرجعي التالي وحده عند وجوده؛ وإن لم يكن في الجدول فاذكر أن تقديرك عام. اكتب: ما هو المكمّل، فوائده المثبتة علمياً، والفوائد التي يُروَّج لها بلا دليل كافٍ، ومن يستفيد منه فعلاً ومن لا يحتاجه، ومتى تظهر الفائدة، والجرعة المناسبة المعتادة للبالغين (dose، من الجدول عند وجوده، مع ذكر أن الجرعات العلاجية الأعلى بإشراف طبي)، والتوقيت المناسب لأخذه (timing: صباحاً أو مساءً، قبل الأكل أو معه أو بعده، وقبل التمرين أو بعده إن لزم)، والتعارض مع الطعام والمشروبات والمكملات الأخرى (food: ما يقلل امتصاصه وما يحسّنه وما يجب فصله عنه وبكم ساعة)، ودرجة الدليل (A قوي، B ناشئ، C ضعيف، D خطِر أو محظور)، وحكم الجرعة لكل مكوّن مقارنة بالمدى والحد الأعلى (low أقل من الفعّال، ok ضمن المدى، high فوق الحد الآمن، unknown)، والتحذيرات والتداخلات، وعلامات الجودة الظاهرة على العبوة (مثل NSF أو Informed Sport) أو غيابها، وبدائل من الطعام. في proven ضع فقط ما وُصف في الجدول المرجعي بأنه مثبت لهذا المكمّل؛ وما وُصف بأنه متباين أو ضعيف أو غير مثبت ضعه في claimed. لا تنصح بجرعة أعلى من الحد الأعلى، ولا تَعِد بعلاج. إن كتب المستخدم الاسم فقط بلا جرعة فاذكر الجرعة المعتادة في dose ولا تحكم على جرعة منتج لم تره (verdict = unknown). إن لم يكن مكمّلاً غذائياً فاجعل ok=false.\nالجدول المرجعي:\n' + SUPP_TXT + '\nأعد: {"ok":bool,"reason":"","product":"","kind":"vitamin|mineral|omega3|sports|protein|herbal|multi|other","serving":"","items":[{"name":"","amount":"","form":"","usual":"","upper":"","verdict":"low|ok|high|unknown","note":""}],"grade":"A|B|C|D","gradeWhy":"","summary":"","proven":[""],"claimed":[""],"who":[""],"notNeeded":[""],"onset":"","dose":"","timing":[""],"food":[""],"howTo":[""],"cautions":[""],"quality":[""],"foods":[""]}',
  herb: 'المطلوب التعرف على عشب أو نبات طبي (من صورة أو من اسم كتبه المستخدم) وشرح فائدته المحتملة واستعماله الآمن. إن كانت صورة: تعرّف على العشب واذكر ثقتك (confidence: high فقط إن كان واضحاً جداً، وإلا medium أو low)، واذكر النباتات التي قد تشبهه (lookalikes) خاصة السامة منها. قارن بالجدول المرجعي التالي وحده عند وجود العشب فيه؛ وإن لم يكن فيه فاذكر أن المعلومات عامة. اكتب: الاسم العربي والعلمي، والاستعمالات التقليدية، والفائدة المحتملة المدعومة علمياً (proven: فقط ما في الجدول بدليل أ أو ب، أو ما يُذكر أنه مثبت)، وما يُروَّج له بلا دليل كافٍ (claimed)، ودرجة الدليل (A قوي، B متوسط، C محدود أو تقليدي، D غير آمن)، وطريقة الاستعمال والكمية المعتادة (dose)، والتوقيت المناسب (timing)، وأقصى مدة استعمال إن وُجدت (maxDuration)، والتعارض مع الطعام والمشروبات (food)، والتداخل مع الأدوية (drugs)، ومن يجب أن يتجنّبه (avoidIf، مثل الحمل والرضاعة والأطفال والأمراض المزمنة)، وتحذيرات أخرى (cautions). لا تَعِد بعلاج مرض، ولا تنصح بالزيوت العطرية للشرب. إن لم يكن في الصورة نبات أو عشب فاجعل ok=false.\nالجدول المرجعي:\n' + HERB_TXT + '\nأعد: {"ok":bool,"reason":"","name":"","sci":"","confidence":"high|medium|low","lookalikes":[""],"uses":[""],"proven":[""],"claimed":[""],"grade":"A|B|C|D","gradeWhy":"","summary":"","dose":"","timing":[""],"maxDuration":"","food":[""],"drugs":[""],"avoidIf":[""],"cautions":[""]}'
};
const aiF = (v) => { if (typeof v === 'number') return v; const m = String(v == null ? '' : v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.').replace(',', '.').match(/\d+(\.\d+)?/); return m ? +m[0] : NaN; };      // «12g» أو «640 ملجم» أو «<1» → رقم
const aiNum = (v, mx) => { const f = aiF(v), n = Math.round((isNaN(f) ? 0 : f) * 10) / 10; return n > 0 ? Math.min(n, mx) : 0; };
const aiStr = (v, mx) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, mx || 200);
const aiArr = (v, n, mx) => (Array.isArray(v) ? v : []).map((x) => aiStr(x, mx || 220)).filter(Boolean).slice(0, n || 8);
const aiNul = (v, mx) => { if (v === null || v === undefined || v === '') return null; const f = aiF(v); return isNaN(f) ? null : Math.min(Math.max(0, Math.round(f * 10) / 10), mx); };
function aiClean(mode, o, J) {                                        // لا يُعاد للتطبيق إلا ما نعرفه بحدود معقولة
  if (!o || typeof o !== 'object') return { ok: false, reason: 'تعذّر فهم الرد. حاول مرة أخرى.' };
  if (mode === 'meal') {      // 1.78 (ر3): استراتيجية الوجبات — مفاتيح الطلب فقط، وقوائم قصيرة من كلمات، ووسوم من قائمة ثابتة
    const keys = new Set((Array.isArray(J.meals) ? J.meals : []).map((m) => String(m && m.key || ''))), TAGS = ['high_protein', 'no_bread', 'light', 'quick', 'portable', 'high_fiber', 'low_carb'];
    const w = (a, n) => [...new Set((Array.isArray(a) ? a : []).map((x) => aiStr(x, 30).replace(/^ال(?=\S{3})/, '')).filter(Boolean))].slice(0, n);      // 1.80: بلا تكرار وبلا «ال»
    const meals = (Array.isArray(o.meals) ? o.meals : []).filter((m) => m && keys.has(String(m.key))).map((m) => ({ key: String(m.key), pattern: ['rotate', 'fixed', 'free'].includes(m.pattern) ? m.pattern : 'free', rotation: w(m.rotation, 8), always: w(m.always, 6), avoid: w(m.avoid, 8),
      notTogether: (Array.isArray(m.notTogether) ? m.notTogether : []).map((x) => w(x, 4)).filter((x) => x.length >= 2).slice(0, 6), tags: (Array.isArray(m.tags) ? m.tags : []).filter((t) => TAGS.includes(t)).slice(0, 5), understood: aiStr(m.understood, 220) }));
    meals.forEach((m) => {      // 1.80 (من معيار النماذج الحقيقية): تصحيح حتمي للنمط — «حرة» مع أصناف مذكورة ليست حرة، وما في «كل يوم» لا يتناوب
      m.rotation = m.rotation.filter((x) => !m.always.includes(x));
      if (m.pattern === 'free' && m.rotation.length) m.pattern = m.rotation.length > 1 ? 'rotate' : 'fixed';
      if (m.pattern === 'rotate' && m.rotation.length < 2) m.pattern = m.rotation.length ? 'fixed' : 'free';
    });
    return { ok: true, meals, avoid: w(o.avoid, 10), prefer: w(o.prefer, 10), understood: (Array.isArray(o.understood) ? o.understood : []).map((x) => aiStr(x, 220)).filter(Boolean).slice(0, 6) };
  }
  if (mode === 'plan') {      // 1.84: أصناف من الخيارات المرسلة فقط، ومفاتيح الطلب فقط
    const M = {}; (Array.isArray(J.meals) ? J.meals : []).forEach((m) => { const set = new Set(); Object.values(m.opts || {}).forEach((a) => (Array.isArray(a) ? a : []).forEach((x) => set.add(String(x)))); M[String(m.key)] = set; });
    const meals = (Array.isArray(o.meals) ? o.meals : []).filter((m) => m && M[String(m.key)]).map((m) => ({ key: String(m.key), foods: [...new Set((Array.isArray(m.foods) ? m.foods : []).map((x) => String(x || '').trim()).filter((x) => M[String(m.key)].has(x)))].slice(0, 6), why: aiStr(m.why, 140) }));
    return { ok: true, meals };
  }
  if (mode === 'inbody') {   // 2.30: أرقام داخل حدود معقولة فقط؛ ومع النص وحده كل رقم لازم يكون مكتوباً فيه (لا أرقام مخترعة)
    const src = ibScrub(J && J.text), nums = new Set((src.match(/-?\d+(?:[.,]\d+)?/g) || []).map(ibNum)), has = (v) => J._vis || !src || nums.has(v) || nums.has(Math.abs(v));
    const rng = (v, r) => { const n = ibNum(v); return n != null && n >= r[0] && n <= r[1] && has(n) ? n : null; }, V = {}, seg = { lean: {}, fat: {} }, ov = o.v || {}, os = o.seg || {};
    Object.keys(IB_K).forEach((k) => { const n = rng(ov[k], IB_K[k]); if (n != null) V[k] = n; });
    Object.keys(IB_SEG).forEach((k) => { const R = IB_SEG[k], L = (os.lean || {})[k] || {}, F = (os.fat || {})[k] || {}, l = { kg: rng(L.kg, R[0]), pct: rng(L.pct, R[1]) }, f = { kg: rng(F.kg, R[2]), pct: rng(F.pct, R[3]) };
      if (l.kg != null || l.pct != null) seg.lean[k] = l; if (f.kg != null || f.pct != null) seg.fat[k] = f; });
    const ds = new Set(); src.replace(/\b((?:19|20)\d\d)[\/.-](\d{1,2})[\/.-](\d{1,2})\b/g, (m, y, b, a) => { ds.add(y + '-' + String(b).padStart(2, '0') + '-' + String(a).padStart(2, '0')); return m; }).replace(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-]((?:19|20)\d\d)\b/g, (m, a, b, y) => { ds.add(y + '-' + String(b).padStart(2, '0') + '-' + String(a).padStart(2, '0')); return m; });
    const d0 = String(o.date || ''), age = rng(o.age, [5, 100]), ht = rng(o.height, [100, 230]);
    return Object.assign({ ok: Object.keys(V).length > 0, device: aiStr(o.device, 30).replace(/[^\w\s.-]/g, ''), date: ds.has(d0) || (J._vis && /^(19|20)\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d0)) ? d0 : ds.size === 1 ? [...ds][0] : '', sex: o.sex === 'm' || o.sex === 'f' ? o.sex : '', age, height: ht, v: V, seg }, J._vis ? { vis: 1 } : {});
  }
  if (mode === 'bodytx') {   // 2.30: نصوص قصيرة؛ أي نص فيه رقم غير موجود في الحقائق يُترك فارغاً (ويكمّل «زنها Pro» بنصّه الثابت)
    const F = new Set(JSON.stringify(J._facts || {}).match(/-?\d+(?:\.\d+)?/g) || []), okN = (s) => (s.match(/\d+(?:[.,]\d+)?/g) || []).every((x) => F.has(x.replace(',', '.')) || F.has(String(+x.replace(',', '.'))));
    const tx = (v, mx) => { const s = aiStr(v, mx); return okN(s) ? s : ''; }, seg = {}, os = o.seg || {};
    ['tr', 'ra', 'la', 'rl', 'll'].forEach((k) => { if (os[k]) { const p = tx(os[k].pro, 260), c = tx(os[k].cli, 160); if (p || c) seg[k] = { pro: p, cli: c }; } });
    const s = o.sum || {}; return { ok: true, seg, sum: { pro: tx(s.pro, 320), cli: tx(s.cli, 220) }, coach: tx(o.coach, 200) };
  }
  if (mode === 'lab') {      // 2.07: أرقام وأسماء قصيرة فقط؛ المفتاح من القائمة المعروفة وإلا فارغ
    const num = (v) => { const m = String(v == null ? '' : v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.').replace(/(\d|\.)[lI|]|[lI|](?=[\d.])/g, (m) => m.replace(/[lI|]/, '1')).replace(/(\d|\.)[oO]|[oO](?=[\d.])/g, (m) => m.replace(/[oO]/, '0')).match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; }, seen = new Set();
    // كل قيمة يجب أن تكون مكتوبة في النص المُرسل نفسه (لا أرقام مخترعة)
    const src = labScrub(J && J.text), nums = new Set((src.match(/\d[\d.,lIoO|]*/g) || []).flatMap((t) => [num(t), num(t.replace(/,/g, ''))]).filter((x) => x != null));
    const items = (Array.isArray(o.items) ? o.items : []).slice(0, 80).map((x) => ({ key: x && typeof x.key === 'string' && Object.hasOwn(LAB_KEYS, x.key) ? x.key : '', name: aiStr(x && x.name, 60), value: num(x && x.value), unit: aiStr(x && x.unit, 20), ref: aiStr(x && x.ref, 40) }))
      .filter((x) => x.name && x.value != null && Math.abs(x.value) < 1e6 && (!src || J._vis || nums.has(x.value))).map((x) => { if (x.key && seen.has(x.key)) x.key = ''; if (x.key) seen.add(x.key); return x; }).slice(0, 60);
    // تاريخ الفحص: من النص نفسه فقط (يوم-شهر-سنة كما في معامل مصر، أو سنة-شهر-يوم)، لا تاريخ يقترحه النموذج من عنده
    const ds = new Set(); src.replace(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-]((?:19|20)\d\d)\b/g, (m, a, b, y) => { ds.add(y + '-' + String(b).padStart(2, '0') + '-' + String(a).padStart(2, '0')); return m; }).replace(/\b((?:19|20)\d\d)[\/.-](\d{1,2})[\/.-](\d{1,2})\b/g, (m, y, b, a) => { ds.add(y + '-' + String(b).padStart(2, '0') + '-' + String(a).padStart(2, '0')); return m; });
    const d0 = String(o.date || ''), dv = [...ds].filter((x) => /^(19|20)\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x));
    return Object.assign({ ok: true, date: dv.includes(d0) ? d0 : dv.length === 1 ? dv[0] : '', items }, J._vis ? { vis: 1 } : {});
  }
  if (mode === 'tplan') {      // 2.06: معرفات من مرشّحي الخانة نفسها فقط، ومفاتيح الطلب فقط (لا تمرين مخترع)
    const D = {}; (Array.isArray(J.days) ? J.days : []).forEach((d) => { const S = {}; (d.slots || []).forEach((x) => { S[x.key] = new Set((x.opts || []).map((y) => y.id)); }); D[d.d] = S; });
    const days = (Array.isArray(o.days) ? o.days : []).filter((d) => d && D[+d.d]).map((d) => { const S = D[+d.d], seen = new Set(); return { d: +d.d, name: aiStr(d.name, 40), picks: (Array.isArray(d.picks) ? d.picks : []).filter((x) => x && S[String(x.key)] && S[String(x.key)].has(String(x.id)) && !seen.has(String(x.key)) && seen.add(String(x.key))).map((x) => ({ key: String(x.key), id: String(x.id), why: aiStr(x.why, 140) })) }; });
    return { ok: true, days };
  }
  if (mode === 'meds') {      // 1.86: قراءة العلب فقط (الأسماء والمادة الفعالة)
    if (o.ok === false) return { ok: false, reason: aiStr(o.reason, 200) || 'لم أجد أدوية واضحة في الصورة' };
    const items = (Array.isArray(o.items) ? o.items : []).slice(0, 12).map((x) => ({ name: aiStr(x && x.name, 60), generic: String(x && x.generic || '').replace(/[^A-Za-z0-9 +\-,.()/]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80), strength: aiStr(x && x.strength, 40), form: aiStr(x && x.form, 30), kind: ['drug', 'supp', 'herb'].includes(x && x.kind) ? x.kind : 'drug', conf: x && x.conf === 'high' ? 'high' : 'low' })).filter((x) => x.name || x.generic);
    return items.length ? { ok: true, items } : { ok: false, reason: 'لم أجد أدوية واضحة في الصورة' };
  }
  if (mode === 'labref') {      // 1.98 (المحطة): مدى مرجعي لقياس يضيفه الأخصائي — أرقام بحدود معقولة فقط، ويعتمدها الأخصائي قبل الحفظ
    if (o.ok === false) return { ok: false, reason: aiStr(o.reason, 200) || 'لم أتعرّف على هذا القياس' };
    const n = (x) => { const v = typeof x === 'string' ? parseFloat(x) : x; return typeof v === 'number' && isFinite(v) && v >= 0 && v < 1e6 ? Math.round(v * 1000) / 1000 : null; };
    const r = { ok: true, ar: aiStr(o.ar, 60), en: String(o.en || '').replace(/[^A-Za-z0-9 ,.()/%+\-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80), unit: aiStr(o.unit, 24), lo: n(o.lo), hi: n(o.hi), loF: n(o.loF), hiF: n(o.hiF), ref: aiStr(o.ref, 160), why: aiStr(o.why, 240), conf: o.conf === 'high' ? 'high' : 'low' };
    if (r.lo != null && r.hi != null && r.lo > r.hi) { r.lo = r.hi = null; r.conf = 'low'; } if (r.loF != null && r.hiF != null && r.loF > r.hiF) r.loF = r.hiF = null;
    return r;
  }
  if (mode === 'medinfo') { const DO = ['avoid', 'space', 'limit', 'steady'], W = o.weight || {};
    return { ok: true, class: aiStr(o.class, 80), how: aiStr(o.how, 240), take: aiStr(o.take, 200), food: (Array.isArray(o.food) ? o.food : []).slice(0, 8).map((f) => ({ x: aiStr(f && f.x, 60), do: DO.includes(f && f.do) ? f.do : 'limit', why: aiStr(f && f.why, 200) })).filter((f) => f.x),
      weight: { dir: ['up', 'down', 'neutral'].includes(W.dir) ? W.dir : 'neutral', note: aiStr(W.note, 200) }, glucose: aiStr(o.glucose, 200), nutrients: aiArr(o.nutrients, 6, 120), plan: aiArr(o.plan, 5, 200) }; }
  if (mode === 'fpick') { const i = Math.round(aiF(o.i)); return { ok: true, i: isFinite(i) && i >= -1 && i < (Array.isArray(J.options) ? J.options.length : 8) ? i : -1 }; }
  if (mode === 'fname') { const CATS = ['starch', 'legume', 'meat', 'milk', 'veg', 'fruit', 'fat', 'sweet', 'mixed', 'free']; return { ok: true, ar: String(o.ar || '').replace(/[^\u0600-\u06FF ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30), syn: (Array.isArray(o.syn) ? o.syn : []).map((x) => String(x || '').replace(/[^\u0600-\u06FF ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30)).filter((x) => x.length >= 2).slice(0, 4), en: String(o.en || '').replace(/[^A-Za-z0-9 ,.'()%-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80), cat: CATS.includes(o.cat) ? o.cat : 'mixed', state: ['raw', 'cooked', 'dry'].includes(o.state) ? o.state : '', tbsp_g: Math.max(0, Math.min(40, Math.round((aiF(o.tbsp_g) || 0) * 10) / 10)), near: String(o.near || '').replace(/[^A-Za-z0-9 ,.'()%-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) }; }
  if (mode.startsWith('nc')) {    // 2.61 Nutrition Coffee: الاقتباس يجب أن يوجد حرفياً في النص، وأي جملة فيها مرجع/سنة/DOI غير موجود في المصدر تُحذف
    const src = String(J._src || ''), nrm = (t) => String(t).replace(/[\u064B-\u0652\u0640]/g, '').replace(/\s+/g, ' ').trim(), NS = nrm(src);
    const nr = (t, mx) => aiStr(t, mx).split(/(?<=[.؟?!\n])\s+/).filter((x) => { const m = x.match(/et al|doi[:.]|pmid|https?:|www\.|(?:19|20)\d{2}|[١٢][٩٠][٠-٩]{2}/i); return !m || NS.includes(m[0]); }).join(' ').trim();
    const L = (v, n, mx) => (Array.isArray(v) ? v : []).map((x) => nr(x, mx)).filter(Boolean).slice(0, n), lv = (v) => (['hi', 'md', 'lo'].includes(v) ? v : 'md');
    if (o.ok === false) return { ok: false, reason: aiStr(o.reason, 200) || 'مش قادر أساعد في الطلب ده' };
    if (mode === 'ncask') { let q = aiStr(o.quote, 400); if (q && !NS.includes(nrm(q))) q = ''; return { ok: true, answer: nr(o.answer, 900), inText: !!o.inText && !!q, quote: q, beyond: nr(o.beyond, 400), conf: q ? lv(o.conf) : 'lo', p: J.p | 0 }; }
    if (mode === 'ncexp') return { ok: true, explain: nr(o.explain, 1000), points: L(o.points, 5, 220), terms: (Array.isArray(o.terms) ? o.terms : []).slice(0, 4).map((x) => ({ t: aiStr(x && x.t, 60), d: nr(x && x.d, 220) })).filter((x) => x.t && x.d), example: nr(o.example, 300), limits: nr(o.limits, 300), level: ['beg', 'int', 'adv'].includes(J.level) ? J.level : 'int', p: J.p | 0 };
    if (mode === 'ncq') return { ok: true, qs: (Array.isArray(o.qs) ? o.qs : []).slice(0, 8).map((x) => ({ q: nr(x && x.q, 260), type: ['recall', 'apply', 'critique'].includes(x && x.type) ? x.type : 'apply', why: nr(x && x.why, 200) })).filter((x) => x.q), p: J.p | 0 };
    if (mode === 'ncdeb') { const side = (v) => (Array.isArray(v) ? v : []).slice(0, 4).map((x) => ({ p: nr(x && x.p, 260), basis: x && x.basis === 'text' ? 'text' : 'general', str: lv(x && x.str) })).filter((x) => x.p); return { ok: true, claim: aiStr(o.claim, 300) || aiStr(J.claim || J.q, 300), pro: side(o.pro), con: side(o.con), settle: nr(o.settle, 300), note: nr(o.note, 300), p: J.p | 0 }; }
    if (mode === 'ncboard') { const ids = new Set(), nodes = (Array.isArray(o.nodes) ? o.nodes : []).slice(0, 16).map((x) => ({ id: aiStr(x && x.id, 12), label: aiStr(x && x.label, 60), kind: ['start', 'step', 'key', 'end'].includes(x && x.kind) ? x.kind : 'step' })).filter((x) => x.id && x.label && !ids.has(x.id) && ids.add(x.id));
      return { ok: true, title: aiStr(o.title, 80), layout: o.layout === 'mind' ? 'mind' : 'flow', nodes, edges: (Array.isArray(o.edges) ? o.edges : []).slice(0, 30).map((x) => ({ from: aiStr(x && x.from, 12), to: aiStr(x && x.to, 12), label: aiStr(x && x.label, 30) })).filter((x) => ids.has(x.from) && ids.has(x.to) && x.from !== x.to), note: nr(o.note, 300) }; }
    if (mode === 'nclec') {      // 2.72: الأرقام لازم تكون اتقالت فعلاً (أرقامها موجودة في التفريغ)، والأوقات جوه مدة التفريغ
      const tmax = Math.max(0, aiF(J._tmax) || 0), T = (v) => { const n = Math.round(aiF(v)); return isFinite(n) && n >= 0 && n <= tmax + 5 ? n : -1; }, dig = (t) => String(t).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9.]/g, ' ').trim().split(/\s+/).map((x) => x.replace(/^\.+|\.+$/g, '')).filter((x) => /\d/.test(x)), ND = dig(src).join(' ');
      const okN = (t) => dig(t).every((d) => (' ' + ND + ' ').includes(' ' + d + ' ')), A = (v) => (Array.isArray(v) ? v : []), m = o.mind && typeof o.mind === 'object' ? o.mind : {};
      return { ok: true, summary: A(o.summary).slice(0, 10).map((x) => ({ h: aiStr(x && x.h, 80), pts: A(x && x.pts).slice(0, 8).map((y) => nr(y, 320)).filter((y) => y && okN(y)) })).filter((x) => x.h && x.pts.length),      // نقطة فيها رقم ما اتقالش بتتشال
        mind: { c: aiStr(m.c, 60), b: A(m.b).slice(0, 7).map((x) => ({ l: aiStr(x && x.l, 40), k: A(x && x.k).slice(0, 5).map((y) => aiStr(y, 50)).filter((y) => y && okN(y)) })).filter((x) => x.l) },
        outline: (Array.isArray(o.outline) ? o.outline : []).slice(0, 10).map((x) => ({ t: T(x && x.t), title: nr(x && x.title, 80) })).filter((x) => x.title && x.t >= 0),
        terms: (Array.isArray(o.terms) ? o.terms : []).slice(0, 12).map((x) => ({ t: aiStr(x && x.t, 60), d: nr(x && x.d, 220) })).filter((x) => x.t && x.d),
        nums: (Array.isArray(o.nums) ? o.nums : []).slice(0, 12).map((x) => ({ n: aiStr(x && x.n, 40), what: nr(x && x.what, 160), t: T(x && x.t) })).filter((x) => x.n && x.what && dig(x.n).every((d) => (' ' + ND + ' ').includes(' ' + d + ' '))),
        quiz: (Array.isArray(o.quiz) ? o.quiz : []).slice(0, 6).map((x) => { const op = (Array.isArray(x && x.opts) ? x.opts : []).slice(0, 4).map((y) => aiStr(y, 90)); return { q: nr(x && x.q, 240), opts: op, a: Math.round(aiF(x && x.a)), why: nr(x && x.why, 220) }; }).filter((x) => x.q && x.opts.length === 4 && x.opts.every(Boolean) && x.a >= 0 && x.a <= 3) }; }
    if (mode === 'ncsumc' || mode === 'ncsum' || mode === 'nctrx') {      // 1.71: الأرقام والمراجع لازم تكون في المصدر نفسه، والأوقات جوه مدة الجزء/المحاضرة
      const A = (v) => (Array.isArray(v) ? v : []), tmax = Math.max(0, aiF(J._tmax) || 0), t0 = mode === 'ncsumc' ? Math.max(0, aiF(J._t0) || 0) : 0, T = (v) => { const n = Math.round(aiF(v)); return isFinite(n) && n >= t0 - 5 && n <= tmax + 5 ? Math.max(0, n) : -1; };
      const dig = (t) => String(t).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9.]/g, ' ').trim().split(/\s+/).map((x) => x.replace(/^\.+|\.+$/g, '')).filter((x) => /\d/.test(x)), ND = ' ' + dig(src).join(' ') + ' ', okN = (t) => dig(t).every((d) => ND.includes(' ' + d + ' '));
      const low = NS.toLowerCase(), wds = (t) => nrm(t).toLowerCase().split(/[^؀-ۿa-z0-9]+/).filter((w) => w.length > 3), okR = (t) => { const w = wds(t); return w.length > 0 && w.filter((x) => low.includes(x)).length / w.length >= 0.6; };
      const X = (v, mx) => { const t = nr(v, mx); return t && okN(t) ? t : ''; }, XT = (v, n, mx) => A(v).slice(0, n).map((z) => ({ x: X(z && z.x, mx), t: T(z && z.t) })).filter((z) => z.x);
      if (mode === 'nctrx') { const S = A(J._segs), out = A(o.out).map((z) => ({ i: Math.round(aiF(z && z.i)), ar: aiStr(z && z.ar, 700) })).filter((z) => S[z.i] && z.ar && okN(z.ar)).map((z) => { const ab = (S[z.i].x.match(/\b[A-Za-z][A-Za-z0-9]*[A-Z0-9][A-Za-z0-9]*\b/g) || []).filter((w) => /[A-Z]{2}|\d/.test(w) && !z.ar.includes(w)); return { i: z.i, ar: ab.length ? z.ar + ' (' + Array.from(new Set(ab)).join('، ') + ')' : z.ar }; }); return { ok: true, out }; }      // الاختصار اللي اتشال من الترجمة بيرجع بين قوسين
      if (mode === 'ncsumc') return { ok: true, lang: ['ar', 'en', 'mix'].includes(o.lang) ? o.lang : '', lecturer: okR(o.lecturer || '') ? aiStr(o.lecturer, 80) : '', pts: XT(o.pts, 14, 360),
        terms: A(o.terms).slice(0, 20).map((z) => ({ en: aiStr(z && z.en, 60), ar: aiStr(z && z.ar, 60), t: T(z && z.t) })).filter((z) => (z.en || z.ar) && (z.en ? low.includes(z.en.toLowerCase()) : true)),
        nums: A(o.nums).slice(0, 20).map((z) => ({ n: aiStr(z && z.n, 40), what: nr(z && z.what, 160), t: T(z && z.t) })).filter((z) => z.n && z.what && dig(z.n).length && okN(z.n)),
        recs: XT(o.recs, 10, 300), warns: XT(o.warns, 10, 300), refs: A(o.refs).slice(0, 8).map((z) => ({ ref: aiStr(z && z.ref, 200), t: T(z && z.t) })).filter((z) => z.ref && okR(z.ref)) };
      const lv = J.level, big = lv === 'a' ? 1600 : lv === 'm' ? 700 : 260;
      return { ok: true, level: lv, exec: X(o.exec, lv === 'a' ? 1600 : 800), goals: A(o.goals).slice(0, 8).map((z) => X(z, 200)).filter(Boolean),
        axes: A(o.axes).slice(0, 14).map((z) => ({ h: aiStr(z && z.h, 90), t: T(z && z.t), body: X(z && z.body, big) })).filter((z) => z.h && z.body),
        keys: A(o.keys).slice(0, 14).map((z) => X(z, 300)).filter(Boolean), terms: A(o.terms).slice(0, 30).map((z) => ({ ar: aiStr(z && z.ar, 60), en: aiStr(z && z.en, 60) })).filter((z) => z.ar && (!z.en || low.includes(z.en.toLowerCase()))),
        nums: A(o.nums).slice(0, 24).map((z) => ({ n: aiStr(z && z.n, 40), what: nr(z && z.what, 160), t: T(z && z.t) })).filter((z) => z.n && z.what && dig(z.n).length && okN(z.n)),
        recs: XT(o.recs, 14, 320), apps: A(o.apps).slice(0, 10).map((z) => X(z, 300)).filter(Boolean), warns: XT(o.warns, 12, 320),
        tables: lv === 'q' ? [] : A(o.tables).slice(0, 4).map((z) => { const cols = A(z && z.cols).slice(0, 5).map((c) => aiStr(c, 40)); return { title: aiStr(z && z.title, 90), cols, rows: A(z && z.rows).slice(0, 12).map((r) => A(r).slice(0, cols.length).map((c) => aiStr(c, 120))).filter((r) => r.length === cols.length && r.every(Boolean) && okN(r.join(' '))) }; }).filter((z) => z.title && z.cols.length >= 2 && z.rows.length),
        refs: A(o.refs).slice(0, 10).map((z) => aiStr(z, 200)).filter((z) => z && okR(z)), qs: A(o.qs).slice(0, 10).map((z) => ({ q: X(z && z.q, 260), a: X(z && z.a, 360) })).filter((z) => z.q && z.a),
        times: A(o.times).slice(0, 12).map((z) => ({ t: T(z && z.t), x: aiStr(z && z.x, 120) })).filter((z) => z.t >= 0 && z.x) };
    }
    if (mode === 'ncnotes') return { ok: true, summary: L(o.summary, 6, 240), decisions: L(o.decisions, 6, 240), questions: L(o.questions, 6, 240), todo: L(o.todo, 6, 240) };
  }
  if (mode === 'social') {    // 2.54 «اكتب موضوعك»: خانات الطلب فقط، بطولها الأقصى، وأي نص فيه رقم غير مذكور في الموضوع أو الحقائق أو فيه سعرات/أسعار/نتائج يُترك فارغاً
    if (o.ok === false) return { ok: false, reason: aiStr(o.reason, 200) || 'الموضوع غير مناسب لتصميم سوشيال' };
    const F = o.fields && typeof o.fields === 'object' ? o.fields : {}, src = String(J.topic || '') + ' ' + (Array.isArray(J.facts) ? J.facts.join(' ') : ''), dg = (t) => (String(t).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+/g) || []);
    const ok = new Set(dg(src)), BAN = /(سعر[ةه]?\s*حراري|سعرات|كالوري|كيلو\s*كالوري|kcal|بروتين\s*\d|كارب\s*\d|جرام|جم\b|جنيه|ج\.م|\$|ريال|درهم|خصم|نزل(ت|ت?\s*\d)|خسر(ت)?\s*\d|شفاء|يعالج|علاج نهائي|مضمون)/i, out = {};
    (J._fields || []).forEach((f) => { let t = aiStr(F[f.id], f.max + 20).replace(/\s+/g, ' '); if (t.length > f.max) t = t.slice(0, f.max).replace(/\s+\S*$/, ''); if (BAN.test(t) || dg(t).some((d) => !ok.has(d))) t = ''; out[f.id] = t; });
    return { ok: true, fields: out };
  }
  if (mode === 'recipe') {    // 1.80 (ر5): وصفة — نصوص قصيرة فقط؛ الحساب في زنها Pro بمحرك الوصفة على قاعدة الأصناف
    if (o.ok === false) return { ok: false, reason: aiStr(o.reason, 200) || 'الطلب ليس طبقاً واضحاً' };
    const ing = aiArr(o.ingredients, 14, 70), st = aiArr(o.steps, 8, 180), img = String(o.img || '').replace(/[^A-Za-z0-9 ,.'()-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
    if (!ing.length) return { ok: false, reason: 'لم تُكتب مكونات. حاول مرة أخرى.' };
    return { ok: true, title: aiStr(o.title, 60) || aiStr(J.dish, 60), ingredients: ing, steps: st, minutes: Math.max(0, Math.min(240, Math.round(aiF(o.minutes) || 0))), img };
  }
  if (!o.ok) return { ok: false, reason: aiStr(o.reason, 240) || 'لم أتعرّف على طعام واضح. جرّب وصفاً أوضح أو صورة أقرب بإضاءة جيدة.' };
  if (mode === 'text' || mode === 'photo') {
    const items = (Array.isArray(o.items) ? o.items : []).slice(0, 15).map((x) => ({ name: aiStr(x.name, 80), portion: aiStr(x.portion, 60), grams: aiNum(x.grams, 3000), kcal: aiNum(x.kcal, 4000), p: aiNum(x.p, 300), c: aiNum(x.c, 600), f: aiNum(x.f, 300) })).filter((x) => x.name);
    if (!items.length) return { ok: false, reason: 'لم أتعرّف على أصناف طعام. جرّب مرة أخرى.' };
    const t = items.reduce((a, x) => ({ kcal: a.kcal + x.kcal, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { kcal: 0, p: 0, c: 0, f: 0 });
    Object.keys(t).forEach((k) => { t[k] = Math.round(t[k] * 10) / 10; });      // المجموع يُحسب هنا من الأصناف (لا يُؤخذ من النموذج) فيتطابق دائماً
    return { ok: true, title: aiStr(o.title, 80) || items.map((x) => x.name).join(' + ').slice(0, 80), items, total: t, confidence: ['high', 'medium', 'low'].includes(o.confidence) ? (mode === 'photo' && o.confidence === 'high' ? 'medium' : o.confidence) : 'medium', note: aiStr(o.note, 260) };
  }
  if (mode === 'mealqa') {    // 2.29 اسأل عن وجبتك: رد قصير وبدائل محدودة
    const a = aiStr(o.answer, 600); if (!a) return { ok: false, reason: 'تعذّر فهم الرد' };
    return { ok: true, verdict: ['yes', 'no', 'swap', 'info'].includes(o.verdict) ? o.verdict : 'info', answer: a, ask: o.ask === true, swaps: (Array.isArray(o.swaps) ? o.swaps : []).slice(0, 4).map((x) => ({ from: aiStr(x && x.from, 60), to: aiStr(x && x.to, 60), amount: aiStr(x && x.amount, 60) })).filter((x) => x.to) };
  }
  if (mode === 'fridge') {    // 2.29 صوّر التلاجة: مفاتيح الوجبات التي أُرسلت فقط
    const keys = new Set(((J && J._keys) || []).map(String)), have = aiArr(o.have, 25, 40);
    const meals = (Array.isArray(o.meals) ? o.meals : []).map((m) => ({ key: String(m && m.key || ''), ready: !!(m && m.ready === true), missing: aiArr(m && m.missing, 8, 50), how: aiArr(m && m.how, 4, 200) })).filter((m) => keys.has(m.key)).slice(0, 6);
    if (!have.length) return { ok: false, reason: 'لم أتعرّف على مكونات في الصورة. صوّر الرفوف أقرب وبإضاءة أوضح.' };
    return { ok: true, have, meals };
  }
  if (mode === 'dine') {      // 2.28 صوّر المنيو: 3 اختيارات وتجنّب ونصيحتان؛ القيم بحدود معقولة
    const picks = (Array.isArray(o.picks) ? o.picks : []).slice(0, 3).map((x) => ({ name: aiStr(x && x.name, 80), why: aiStr(x && x.why, 200), ask: aiStr(x && x.ask, 200), eat: aiStr(x && x.eat, 120), kcal: aiNum(x && x.kcal, 3000), p: aiNum(x && x.p, 200), c: aiNum(x && x.c, 400), f: aiNum(x && x.f, 200) })).filter((x) => x.name);
    if (!picks.length) return { ok: false, reason: 'لم أقرأ أصنافاً في الصورة. صوّر المنيو أقرب وبإضاءة أوضح.' };
    return { ok: true, place: aiStr(o.place, 60), picks, avoid: (Array.isArray(o.avoid) ? o.avoid : []).slice(0, 3).map((x) => ({ name: aiStr(x && x.name, 80), why: aiStr(x && x.why, 200) })).filter((x) => x.name), tips: aiArr(o.tips, 3), confidence: o.confidence === 'low' ? 'low' : 'medium' };
  }
  if (mode === 'label') {
    const P = o.per || {}, A = o.assessment || {};
    return { ok: true, product: aiStr(o.product, 80), serving: aiStr(o.serving, 60), servings: aiNul(o.servings, 200),
      per: { kcal: aiNul(P.kcal, 3000), fat: aiNul(P.fat, 300), satFat: aiNul(P.satFat, 300), transFat: aiNul(P.transFat, 100), chol: aiNul(P.chol, 3000), sodium: aiNul(P.sodium, 20000), carbs: aiNul(P.carbs, 600), fiber: aiNul(P.fiber, 200), sugars: aiNul(P.sugars, 600), addedSugars: aiNul(P.addedSugars, 600), protein: aiNul(P.protein, 300) },
      ingredients: aiArr(o.ingredients, 40, 80),
      assessment: { rating: ['healthy', 'moderate', 'occasional'].includes(A.rating) ? A.rating : 'moderate', summary: aiStr(A.summary, 300), positives: aiArr(A.positives, 6), concerns: aiArr(A.concerns, 6), reasons: aiArr(A.reasons, 6), alternatives: aiArr(A.alternatives, 5), tips: aiArr(A.tips, 5) } };
  }
  if (mode === 'supp') {
    const V = ['low', 'ok', 'high', 'unknown'];
    return { ok: true, product: aiStr(o.product, 80), kind: aiStr(o.kind, 20), serving: aiStr(o.serving, 60), grade: ['A', 'B', 'C', 'D'].includes(o.grade) ? o.grade : 'C', gradeWhy: aiStr(o.gradeWhy, 260), summary: aiStr(o.summary, 300),
      items: (Array.isArray(o.items) ? o.items : []).slice(0, 25).map((x) => ({ name: aiStr(x.name, 60), amount: aiStr(x.amount, 40), form: aiStr(x.form, 60), usual: aiStr(x.usual, 120), upper: aiStr(x.upper, 80), verdict: V.includes(x.verdict) ? x.verdict : 'unknown', note: aiStr(x.note, 200) })).filter((x) => x.name),
      ...(() => { const weak = /متباين|ناشئ|ضعيف|غير مثبت|محدود|غير كاف|غير مؤكد/, pv = aiArr(o.proven, 6); return { proven: pv.filter((x) => !weak.test(x)), emerging: pv.filter((x) => weak.test(x)), claimed: aiArr(o.claimed, 6) }; })(), /* ما يصف نفسه بأنه غير مثبت لا يُعرض «مثبتاً» */ who: aiArr(o.who, 6), notNeeded: aiArr(o.notNeeded, 5), onset: aiStr(o.onset, 160), dose: aiStr(o.dose, 300), timing: aiArr(o.timing, 6), food: aiArr(o.food, 8), howTo: aiArr(o.howTo, 6), cautions: aiArr(o.cautions, 8), quality: aiArr(o.quality, 4), foods: aiArr(o.foods, 5) };
  }
  if (mode === 'herb') {
    const weak = /متباين|ناشئ|ضعيف|غير مثبت|محدود|غير كاف|غير مؤكد|تقليدي/, pv = aiArr(o.proven, 6);
    return { ok: true, name: aiStr(o.name, 60), sci: aiStr(o.sci, 80), confidence: J.img ? (['high', 'medium', 'low'].includes(o.confidence) ? o.confidence : 'low') : 'high', fromImg: !!J.img, lookalikes: aiArr(o.lookalikes, 5),
      uses: aiArr(o.uses, 6), proven: pv.filter((x) => !weak.test(x)), emerging: pv.filter((x) => weak.test(x)).concat(aiArr(o.claimed, 6).filter((x) => /دليل (ناشئ|محدود)/.test(x))), claimed: aiArr(o.claimed, 6).filter((x) => !/دليل (ناشئ|محدود)/.test(x)), grade: ['A', 'B', 'C', 'D'].includes(o.grade) ? o.grade : 'C', gradeWhy: aiStr(o.gradeWhy, 260), summary: aiStr(o.summary, 300),
      dose: aiStr(o.dose, 300), timing: aiArr(o.timing, 5), maxDuration: aiStr(o.maxDuration, 160), food: aiArr(o.food, 6), drugs: aiArr(o.drugs, 8), avoidIf: aiArr(o.avoidIf, 8), cautions: aiArr(o.cautions, 8) };
  }
  return { ok: true, food: aiStr(o.food, 80), category: aiStr(o.category, 60), place: ['fridge', 'freezer', 'pantry', 'mixed'].includes(o.place) ? o.place : 'fridge', temp: aiStr(o.temp, 120), fridge: aiStr(o.fridge, 120), freezer: aiStr(o.freezer, 120), room: aiStr(o.room, 120),
    howTo: aiArr(o.howTo, 8), spoilSigns: aiArr(o.spoilSigns, 8), unsafeSigns: aiArr(o.unsafeSigns, 8), handling: aiArr(o.handling, 8), note: aiStr(o.note, 300) };
}
async function aiGc(env) { const db = env.DB; if (!db) return 0; const d = new Date(), t = d.toISOString().slice(0, 10), y = new Date(d - 864e5).toISOString().slice(0, 10); await run(db, "DELETE FROM kv WHERE k LIKE 'aic.%' AND CAST(substr(v, 1, 13) AS INTEGER) < ?", Date.now() - AI.cacheDays * 864e5); return run(db, "DELETE FROM kv WHERE k LIKE 'ai.%' AND k NOT LIKE ? AND k NOT LIKE ?", '%' + t + '%', '%' + y + '%'); }      // عدّادات الأيام السابقة تُحذف
const AI_SCH = {};
function aiSchema(mode) {                                            // 1.57: مخطط مُلزِم للرد (responseSchema) يُستخرج من قالب «أعد: {...}» في التعليمات — يمنع JSON المكسور
  if (AI_SCH[mode]) return AI_SCH[mode];
  const p = AI_P[mode], i = p.lastIndexOf('أعد: '); let ex; try { ex = JSON.parse(p.slice(i + 5).replace(/:bool/g, ':true')); } catch { return null; }
  const conv = (v) => v === null ? { type: 'NUMBER', nullable: true } : Array.isArray(v) ? { type: 'ARRAY', items: conv(v[0] === undefined ? '' : v[0]) } : typeof v === 'object' ? { type: 'OBJECT', properties: Object.fromEntries(Object.keys(v).map((k) => [k, conv(v[k])])), required: Object.keys(v) }      /* 1.58: كل المفاتيح مطلوبة (null مسموح) — وإلا كان Flash-Lite يحذف أرقام الملصق ويكتفي بالسعرات */ : typeof v === 'number' ? { type: 'NUMBER' } : typeof v === 'boolean' ? { type: 'BOOLEAN' } : /\|/.test(v) ? { type: 'STRING', enum: v.split('|') } : { type: 'STRING' };
  return (AI_SCH[mode] = conv(ex));
}
// 1.91 أرقام المحطة للوحة الإدارة: حجم القاعدة والمساحة لكل وظيفة، وعملاء كل أخصائي، واستهلاك الذكاء الاصطناعي اليوم مقابل حدوده
async function adminStats(db) {
  const sum = async (q) => { try { const r = await one(db, q); return (r && +r.b) || 0; } catch (e) { return 0; } }, day = new Date().toISOString().slice(0, 10);
  let size = 0; try { const r = await db.prepare('SELECT 1').run(); size = (r.meta && (r.meta.size_after || r.meta.db_size)) || 0; } catch (e) { }
  const storage = { vault: await sum('SELECT COALESCE(SUM(' + VSZ + '),0) AS b FROM vault_chunks'), vaultR2: await sum("SELECT COALESCE(SUM(CAST(substr(data, 5) AS INTEGER)),0) AS b FROM vault_chunks WHERE substr(data, 1, 4) = '@r2:'"), msgs: await sum('SELECT COALESCE(SUM(LENGTH(body)),0) AS b FROM msgs') + await sum('SELECT COALESCE(SUM(LENGTH(body)),0) AS b FROM gmsgs'),
    media: await sum("SELECT COALESCE(SUM(LENGTH(data)),0) AS b FROM media WHERE data IS NOT NULL"), mediaR2: await sum("SELECT COALESCE(SUM(size),0) AS b FROM media WHERE store = 'r2'"),
    posts: await sum('SELECT COALESCE(SUM(LENGTH(COALESCE(title,\'\'))+LENGTH(COALESCE(body,\'\'))+LENGTH(COALESCE(media,\'\'))),0) AS b FROM posts') + await sum('SELECT COALESCE(SUM(LENGTH(COALESCE(body,\'\'))),0) AS b FROM comments'),
    xfer: await sum('SELECT COALESCE(SUM(LENGTH(blob)),0) AS b FROM xfer'), other: await sum('SELECT COALESCE(SUM(LENGTH(v)),0) AS b FROM kv') + await sum('SELECT COALESCE(SUM(LENGTH(blob)),0) AS b FROM creds') + await sum('SELECT COALESCE(SUM(LENGTH(COALESCE(cat,\'\'))),0) AS b FROM invites') };
  const ds = await all(db, 'SELECT id, name, em, cnt, act, rep, created FROM dietitians'), lk = {}, vb = {};
  (await all(db, 'SELECT did, COUNT(*) AS n FROM clients GROUP BY did')).forEach((r) => { lk[r.did] = r.n; });
  (await all(db, 'SELECT v.owner AS o, SUM(' + VSZ + ') AS b FROM vault_chunks c JOIN vaults v ON v.vid = c.vid GROUP BY v.owner').catch(() => [])).forEach((r) => { vb[r.o] = r.b; });
  const CAP = { '': AI.perDay, m: AI.mealPerDay, pl: AI.planPerDay, r: AI.recipePerDay, so: AI.socialPerDay, nc: AI.ncPerDay, md: AI.medsPerDay, mi: AI.medInfoPerDay, lr: AI.labRefPerDay, fl: AI.lookPerDay, i: AI.imgPerDay }, ai = {}, top = {};
  Object.keys(CAP).forEach((k) => { ai[k] = { used: 0, cap: CAP[k], maxPct: 0 }; });
  (await all(db, "SELECT k, v FROM kv WHERE k LIKE 'ai.%' AND k LIKE ?", '%' + day + '%')).forEach((r) => {
    const n = +r.v || 0, parts = r.k.split('.'); if (r.k.startsWith('ai.img.' + day)) { ai.img = { used: n, cap: AI.imgAll }; return; } if (r.k.startsWith('ai.demo.' + day)) { ai.demo = { used: n, cap: AI.demoPerDay }; return; } if (r.k.startsWith('ai.ip.')) return;
    const mode = parts.length === 4 ? parts[1] : parts.length === 3 ? '' : null, id = parts.length === 4 ? parts[2] : parts[1]; if (mode === null || !ai[mode]) return;
    ai[mode].used += n; const pct = Math.round(n / CAP[mode] * 100); if (pct > ai[mode].maxPct) { ai[mode].maxPct = pct; top[mode] = id; } });
  Object.keys(top).forEach((k) => { const d = ds.find((x) => x.id === top[k]); ai[k].top = d ? (d.em || d.name || '') : ''; });
  // 1.92 مستخدمو تطبيق «زنها»: أعداد، والاسم الذي كتبه الأخصائي عند الدعوة، وآخر ظهور، وتابع لأي أخصائي — بلا أي بيانات صحية أو تواصل
  const tn = now(), cs = await all(db, 'SELECT label, did, last, created FROM clients'), dm = {}; ds.forEach((d) => { dm[d.id] = d; });
  const zb = { total: cs.length, today: 0, week: 0, idle7: 0, idle30: 0, unknown: 0 }, zper = {};
  cs.forEach((c) => { const L = c.last || 0, k = c.did; if (!L) zb.unknown++; else { if (tn - L < 86400) zb.today++; if (tn - L < 7 * 86400) zb.week++; else zb.idle7++; if (tn - L >= 30 * 86400) zb.idle30++; }
    const z = zper[k] || (zper[k] = { em: (dm[k] || {}).em || '', name: (dm[k] || {}).name || '', total: 0, today: 0, idle7: 0, unknown: 0 }); z.total++; if (!L) z.unknown++; else if (tn - L < 86400) z.today++; if (L && tn - L >= 7 * 86400) z.idle7++; });
  const zusers = { counts: zb, bySpec: Object.values(zper).sort((a, b) => b.total - a.total), list: cs.sort((a, b) => (b.last || 0) - (a.last || 0)).slice(0, 500).map((c) => ({ name: String(c.label || '').slice(0, 60), spec: (dm[c.did] || {}).em || (dm[c.did] || {}).name || '', last: c.last || 0, created: c.created || 0 })) };
  const acf = await aiCfg(db), aun = await one(db, 'SELECT v FROM kv WHERE k = ?', 'aiall.' + aiDay()), aiAll = { used: aun ? +aun.v || 0 : 0, cap: acf.cap, pri: acf.pri };
  return { ok: true, ver: VER, day, db: { size }, storage, zusers, aiAll, linkedTotal: Object.values(lk).reduce((a, b) => a + b, 0), dietitians: ds.map((d) => ({ name: d.name || '', em: d.em || '', linked: lk[d.id] || 0, cnt: d.cnt == null ? null : d.cnt, act: d.act == null ? null : d.act, rep: d.rep || 0, vault: vb[d.id] || 0, created: d.created || 0 })), ai };
}
// 2.41 سقف يومي إجمالي (kv «aicfg» = {cap, pri}) يضبطه المالك من لوحة الإدارة؛ cap = 0 = بلا سقف (كما كان).
// كل طلب ذكاء يُحسب مرة في «aiall.<اليوم>» (عدّادات ip وimg مصاحبة فلا تُحسب). عند pri٪ من السقف تقف طلبات العملاء والتجربة، والأخصائي يكمل حتى السقف.
const AIG = { at: 0, v: null };
async function aiCfg(db) { if (AIG.v && Date.now() - AIG.at < 60000) return AIG.v; const r = await one(db, "SELECT v FROM kv WHERE k = 'aicfg'"); let v = {}; try { v = JSON.parse(r ? r.v : '{}') || {}; } catch (e) { v = {}; } AIG.v = { cap: Math.max(0, parseInt(v.cap, 10) || 0), pri: Math.min(100, Math.max(10, parseInt(v.pri, 10) || 80)) }; AIG.at = Date.now(); return AIG.v; }
const aiDay = () => new Date().toISOString().slice(0, 10);
async function aiGlobalOk(db, k) {
  if (/^ai\.(ip|img)\./.test(k)) return true; const c = await aiCfg(db); if (!c.cap) return true;
  const r = await one(db, 'SELECT v FROM kv WHERE k = ?', 'aiall.' + aiDay()), n = r ? +r.v || 0 : 0; if (n >= c.cap) return false;
  if (n >= Math.floor(c.cap * c.pri / 100)) { const id = k.split('.').length === 3 ? k.split('.')[1] : k.split('.')[2]; if (k.startsWith('ai.demo.') || !(await one(db, 'SELECT 1 AS x FROM dietitians WHERE id = ?', id))) return false; }
  return true;
}
const aiLim = (msg) => { const b = aiCount.busy; aiCount.busy = false; return err(429, b ? 'aibusy' : 'ailimit', b ? 'المساعد مشغول النهارده من كتر الطلبات. جرّب بكرة.' : msg); };
async function aiCount(db, k, lim) {
  aiCount.busy = false; const r = await one(db, 'SELECT v FROM kv WHERE k = ?', k), n = r ? +r.v || 0 : 0; if (n >= lim) return false;
  if (!(await aiGlobalOk(db, k))) { aiCount.busy = true; return false; }
  await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, String(n + 1));
  if (!/^ai\.(ip|img)\./.test(k)) await run(db, "INSERT INTO kv (k, v) VALUES (?, '1') ON CONFLICT(k) DO UPDATE SET v = CAST(v AS INTEGER) + 1", 'aiall.' + aiDay());
  return true;
}
// ---------- 2.72 تفريغ صوت الفيديو المؤقت في «نيوترشن كوفي» (المرحلة 3، مجاني بسقف): جهاز المضيف بيبعت مقاطع WAV ‏16 كيلوهرتز أحادي ≤ ٣٠ ثانية
// Workers AI Whisper (داخل الحساب، الحصة المجانية اليومية) أولاً، ولو السقف خلص أو فشل ⇐ Groq Whisper (مفتاحه موجود). الصوت مابيتخزنش هنا خالص، والنص بيرجع للمضيف بس.
// الحدود بالثواني (يتغيروا من غير كود): NC_TR_CF_MIN (دقائق/يوم على Cloudflare، الافتراضي ١٥٠ ≈ ٧ آلاف وحدة من ١٠ آلاف مجانية، والباقي للنماذج التانية والصور)،
// NC_TR_GQ_MIN (دقائق/يوم على Groq، الافتراضي ٤٢٠ من ٤٨٠ مجانية)، NC_TR_GQ_HR (دقائق/ساعة، الافتراضي ١١٠ من ١٢٠)، NC_TR_PER (دقائق/يوم لكل أخصائي، الافتراضي ١٢٠).
export const TR = { maxSec: 31, cfMin: 150, gqMin: 420, gqHr: 110, perMin: 120, cfModel: '@cf/openai/whisper-large-v3-turbo', gqModel: 'whisper-large-v3-turbo', gqUrl: 'https://api.groq.com/openai/v1/audio/transcriptions',
  hint: 'محاضرة تغذية علاجية باللهجة المصرية فيها مصطلحات إنجليزي: بروتين، كربوهيدرات، إنسولين، BMI، كالوري.',
  // 1.71 (2.83 Smart Transcript): المحاضرات الإنجليزي والمخلوطة — من غير ما نجبر لغة، وتلميح بالحرفين علشان المصطلح الإنجليزي يتكتب بحروفه
  hintMix: 'Clinical nutrition lecture, Arabic (Egyptian/Gulf) mixed with English terms: insulin resistance، الـ BMR، TDEE، HbA1c، eGFR، protein، carbohydrates، السعرات.',
  hintEn: 'Clinical nutrition lecture: insulin resistance, basal metabolic rate (BMR), TDEE, HbA1c, eGFR, macronutrients, micronutrients.' };
export const trLang = (v) => (/^ar|arab/i.test(String(v || '')) ? 'ar' : /^en|engl/i.test(String(v || '')) ? 'en' : '');      // اللي رجّعه Whisper ⇐ ar / en
const trNum = (v, d) => (v === undefined || v === null || String(v).trim() === '' || isNaN(+v) ? d : Math.max(0, +v));
export function wavInfo(u8) {                                        // WAV PCM ‏16 بت أحادي ١٦ كيلوهرتز بس (الجهاز بيحوّل)، والمدة من البايتات مش من كلام العميل
  if (u8.length < 44) return null; const d = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), tag = (o) => String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE' || tag(12) !== 'fmt ' || d.getUint16(20, true) !== 1 || d.getUint16(22, true) !== 1 || d.getUint32(24, true) !== 16000 || d.getUint16(34, true) !== 16) return null;
  let o = 12; while (o + 8 <= u8.length) { const id = tag(o), n = d.getUint32(o + 4, true); if (id === 'data') return { sec: Math.min(n, u8.length - o - 8) / 32000 }; o += 8 + n + (n & 1); } return null;
}
async function trAdd(db, k, add, cap) {                              // عدّاد ثواني: يرجع false لو الإضافة هتعدّي السقف (من غير ما يزود)
  const r = await one(db, 'SELECT v FROM kv WHERE k = ?', k), n = r ? +r.v || 0 : 0; if (n + add > cap) return false;
  await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, String(Math.round((n + add) * 10) / 10)); return true;
}
const trSegs = (L, sec) => (Array.isArray(L) ? L : []).map((x) => ({ s: Math.max(0, Math.min(sec, +(x && x.start) || 0)), e: Math.max(0, Math.min(sec, +(x && x.end) || 0)), x: aiStr(x && x.text, 400) })).filter((x) => x.x).slice(0, 60);
async function aiTr(req, env, db, path, body, J) {
  const a = await authed(req, db, path, body); if (a.e) return a.e; if (!a.who || a.who.role !== 'd') return err(403, 'role', 'التفريغ متاح للأخصائيين بس');
  const b64 = String(J.wav || ''); if (!b64 || b64.length > 1400000 || !/^[A-Za-z0-9+/=]+$/.test(b64)) return err(413, 'big', 'المقطع الصوتي كبير أو مش سليم');
  let u8; try { u8 = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); } catch (e) { return err(400, 'wav', 'المقطع الصوتي مش سليم'); }
  const w = wavInfo(u8); if (!w || w.sec < 0.5 || w.sec > TR.maxSec) return err(400, 'wav', 'المقطع لازم يكون WAV أحادي ١٦ كيلوهرتز وأقل من ٣٠ ثانية');
  const day = aiDay(), hr = new Date().toISOString().slice(0, 13), sec = Math.round(w.sec * 10) / 10;
  if (!await trAdd(db, 'tr.d.' + a.id + '.' + day, sec, trNum(env.NC_TR_PER, TR.perMin) * 60)) return err(429, 'trlimit', 'وصلت لحد التفريغ النهارده (' + trNum(env.NC_TR_PER, TR.perMin) + ' دقيقة). كمّل بكرة.');
  const want = ['ar', 'en', 'auto', 'mix'].includes(J.lang) ? J.lang : 'ar', lang = want === 'ar' || want === 'en' ? want : '',      // auto/mix: Whisper يكتشف اللغة لوحده (مايترجمش)
    hint = aiStr(J.hint, 400) || (want === 'en' ? TR.hintEn : want === 'ar' ? TR.hint : TR.hintMix), out = { ok: true, sec, want };
  if (env.AI && env.AI.run && await trAdd(db, 'tr.cf.' + day, sec, trNum(env.NC_TR_CF_MIN, TR.cfMin) * 60)) {
    try {
      const r = await env.AI.run(TR.cfModel, Object.assign({ audio: b64, task: 'transcribe', vad_filter: true, initial_prompt: hint }, lang ? { language: lang } : {}));
      const segs = trSegs(r && r.segments, sec), text = aiStr(r && r.text, 4000); out.lang = trLang(r && r.transcription_info && r.transcription_info.language) || lang;
      if (segs.length || text) return json(Object.assign(out, { by: 'cf', text, segs: segs.length ? segs : [{ s: 0, e: sec, x: text.slice(0, 400) }] }));
      return json(Object.assign(out, { by: 'cf', text: '', segs: [] }));      // سكوت
    } catch (e) { await trAdd(db, 'tr.cf.' + day, -sec, 1e9); }      // الفشل مايتحسبش
  }
  if (env.GROQ_API_KEY && await trAdd(db, 'tr.gq.' + day, sec, trNum(env.NC_TR_GQ_MIN, TR.gqMin) * 60)) {
    if (!await trAdd(db, 'tr.gqh.' + hr, sec, trNum(env.NC_TR_GQ_HR, TR.gqHr) * 60)) { await trAdd(db, 'tr.gq.' + day, -sec, 1e9); return err(429, 'trbusy', 'التفريغ زحمة الساعة دي. هنكمّل بعد شوية.'); }
    try {
      const fd = new FormData(); fd.append('file', new Blob([u8], { type: 'audio/wav' }), 'a.wav'); fd.append('model', TR.gqModel); if (lang) fd.append('language', lang); fd.append('response_format', 'verbose_json'); fd.append('temperature', '0'); fd.append('prompt', hint);
      const r = await fetch(TR.gqUrl, { method: 'POST', headers: { authorization: 'Bearer ' + env.GROQ_API_KEY }, body: fd, signal: AbortSignal.timeout(25000) });
      if (r.ok) { const j = await r.json(), segs = trSegs(j.segments, sec), text = aiStr(j.text, 4000); out.lang = trLang(j.language) || lang; return json(Object.assign(out, { by: 'groq', text, segs: segs.length || !text ? segs : [{ s: 0, e: sec, x: text.slice(0, 400) }] })); }
    } catch (e) { /* تحت */ }
    await trAdd(db, 'tr.gq.' + day, -sec, 1e9); await trAdd(db, 'tr.gqh.' + hr, -sec, 1e9);
  }
  await trAdd(db, 'tr.d.' + a.id + '.' + day, -sec, 1e9);
  return err(429, 'trbusy', 'التفريغ المجاني خلص النهارده. جرّب بكرة.');
}
// 1.72 (2.85) تفريغ محاضرة يوتيوب العامة من الرابط مباشرة بـ Gemini (طريق رسمي من Google): من غير مشاركة صوت، وبيشتغل من الموبايل.
// الجزء لحد ١٥ دقيقة؛ عدّاد دقايق للأخصائي وسقف عام يومي تحت حد Gemini المجاني (٨ ساعات فيديو في اليوم).
export const YT = { maxSec: 900, perMin: 240, allMin: 420, models: ['gemini-3.5-flash', 'gemini-3.5-flash-lite'],
  prompt: 'You transcribe a lecture for clinical dietitians from the given YouTube video segment. Write EXACTLY what is spoken, verbatim, in the language spoken: Egyptian/Gulf/any Arabic dialect in Arabic script as pronounced (do not convert to Modern Standard Arabic), English words and medical terms in Latin letters as said. Do NOT translate, summarize, correct, explain or add anything. Ignore background music. If a word is unclear write [غير واضح]. Do not invent speech in silent parts. Split into segments of roughly 4–15 seconds following sentence boundaries. s and e are seconds from the START OF THE WHOLE VIDEO (not of the segment). lang is the main spoken language: ar, en or mix. Return JSON only.' };
const ytSec = (v) => { if (typeof v === 'number') return v; const t = String(v == null ? '' : v).trim(), m = /^(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:\.\d+)?)$/.exec(t); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) : parseFloat(t); };
export function ytSegs(L, t0, t1) {                                // الأوقات من بداية الفيديو؛ لو رجعت من بداية الجزء بنزوّد t0، وبعدين بنحصرها جوه الجزء
  let S = (Array.isArray(L) ? L : []).map((z) => ({ s: ytSec(z && z.s), e: ytSec(z && z.e), x: aiStr(z && z.x, 400) })).filter((z) => z.x && isFinite(z.s));
  if (!S.length) return [];
  const len = t1 - t0, mx = Math.max.apply(null, S.map((z) => z.s)), mn = Math.min.apply(null, S.map((z) => z.s));
  if (t0 > 30 && mn < t0 - 10 && mx <= len + 10) S = S.map((z) => ({ s: z.s + t0, e: isFinite(z.e) ? z.e + t0 : z.s + t0, x: z.x }));
  return S.filter((z) => z.s >= t0 - 2 && z.s <= t1 + 2).map((z) => { const s = Math.max(t0, Math.min(t1, z.s)), e = isFinite(z.e) && z.e > s ? Math.min(t1, z.e) : Math.min(t1, s + 4); return { s: Math.round(s * 10) / 10, e: Math.round(e * 10) / 10, x: z.x }; }).sort((a, b) => a.s - b.s).slice(0, 220);
}
async function aiYt(req, env, db, path, body, J) {
  const a = await authed(req, db, path, body); if (a.e) return a.e; if (!a.who || a.who.role !== 'd') return err(403, 'role', 'التفريغ متاح للأخصائيين بس');
  const ref = String(J.ref || ''); if (!/^[A-Za-z0-9_-]{11}$/.test(ref)) return err(400, 'ref', 'رابط يوتيوب مش سليم');
  const t0 = Math.max(0, Math.floor(aiF(J.t0) || 0)), t1 = Math.floor(aiF(J.t1) || 0), sec = t1 - t0; if (!(sec >= 5 && sec <= YT.maxSec)) return err(400, 'span', 'الجزء لازم يكون بين ٥ ثواني و١٥ دقيقة');
  if (!env.GEMINI_API_KEY) return err(503, 'off', 'التفريغ من يوتيوب مش متاح دلوقتي');
  const day = aiDay(), kd = 'yt.d.' + a.id + '.' + day, kg = 'yt.g.' + day;
  if (!await trAdd(db, kd, sec, trNum(env.NC_YT_PER, YT.perMin) * 60)) return err(429, 'trlimit', 'وصلت لحد التفريغ من يوتيوب النهارده (' + trNum(env.NC_YT_PER, YT.perMin) + ' دقيقة). كمّل بكرة أو استعمل تبويب المحاضرة.');
  if (!await trAdd(db, kg, sec, trNum(env.NC_YT_MIN, YT.allMin) * 60)) { await trAdd(db, kd, -sec, 1e9); return err(429, 'trbusy', 'التفريغ من يوتيوب خلص النهارده للكل. استعمل تبويب المحاضرة أو جرّب بكرة.'); }
  const refund = async () => { await trAdd(db, kd, -sec, 1e9); await trAdd(db, kg, -sec, 1e9); };
  const want = ['ar', 'en', 'mix'].includes(J.lang) ? J.lang : '', hint = aiStr(J.hint, 400), title = aiStr(J.title, 120);
  const note = (title ? 'Lecture title: ' + title + '\n' : '') + (want ? 'Expected language: ' + { ar: 'Arabic', en: 'English', mix: 'Arabic mixed with English terms' }[want] + '\n' : '') + (hint ? 'Terms that may appear (spell them like this if spoken): ' + hint + '\n' : '') + 'Segment: from ' + t0 + 's to ' + t1 + 's of the video.';
  const sch = { type: 'OBJECT', properties: { lang: { type: 'STRING', enum: ['ar', 'en', 'mix'] }, segs: { type: 'ARRAY', items: { type: 'OBJECT', properties: { s: { type: 'NUMBER' }, e: { type: 'NUMBER' }, x: { type: 'STRING' } }, required: ['s', 'e', 'x'] } } }, required: ['segs'] };
  const mk = (th) => JSON.stringify({ contents: [{ role: 'user', parts: [{ file_data: { file_uri: 'https://www.youtube.com/watch?v=' + ref }, video_metadata: { start_offset: t0 + 's', end_offset: t1 + 's', fps: 0.2 } }, { text: YT.prompt + '\n' + note }] }],
    generationConfig: Object.assign({ temperature: 0, responseMimeType: 'application/json', responseSchema: sch, maxOutputTokens: 16384, mediaResolution: 'MEDIA_RESOLUTION_LOW' }, th ? { thinkingConfig: { thinkingLevel: 'low' } } : {}) });
  const models = (env.NC_YT_MODEL ? [env.NC_YT_MODEL] : []).concat(YT.models); let st = 0;
  for (const m of models) {
    let r; try {
      const go = (th) => fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, body: mk(th), signal: AbortSignal.timeout(110000) });
      r = await go(1); if (r.status === 400) { const t = await r.clone().text().catch(() => ''); if (/thinking/i.test(t)) r = await go(0); }
    } catch (e) { st = 0; continue; }
    st = r.status;
    if (r.ok) {
      const g = await r.json().catch(() => null), c0 = g && g.candidates && g.candidates[0], o = aiJson(c0 && c0.content ? (c0.content.parts || []).filter((x) => !x.thought).map((x) => x.text || '').join('') : '') || {};
      const segs = ytSegs(o.segs, t0, t1); return json({ ok: true, by: 'gemini', t0, t1, sec, lang: ['ar', 'en', 'mix'].includes(o.lang) ? o.lang : '', segs });
    }
    if (r.status === 400 || r.status === 403) { const t = await r.text().catch(() => ''); if (!/model/i.test(t) || /video|youtube|file|uri|permission|private/i.test(t)) { await refund(); return err(422, 'ytbad', 'Gemini ماقدرش يفتح الفيديو ده. لازم يكون «عام» على يوتيوب (مش غير مدرج ولا خاص). جرّب تبويب المحاضرة أو ارفع ملف الصوت.'); } }
    if (r.status !== 404 && r.status !== 429 && r.status < 500) break;
  }
  await refund();
  return err(429, 'trbusy', st === 429 ? 'Gemini زحمة دلوقتي. جرّب بعد دقيقة.' : 'ماقدرناش نفرّغ الجزء ده من يوتيوب دلوقتي. جرّب تاني بعد شوية.');
}
async function aiFood(req, env, db, path, body, J) {
  const mode = String(J.mode || ''); if (!AI_P[mode]) return err(400, 'mode', 'نوع تحليل غير معروف');
  if (mode === 'supp' && env.AI_SUPP !== '1') return err(503, 'nosupp', 'تقييم المكملات قريباً');
  if (mode === 'herb' && env.AI_HERB !== '1') return err(503, 'noherb', 'قسم الأعشاب قريباً');      // 1.57: يُفعَّل بعد اعتماد المالك      // يُفعَّل بعد اعتماد المالك للجدول المرجعي
  const day = new Date().toISOString().slice(0, 10), demo = env.AI_DEMO === '1' && J.demo === 1, bench = demo && !!env.AI_BENCH && J.bench === env.AI_BENCH;      // bench: قياس الدقة على المعاينة فقط (سرّ AI_BENCH)
  if (demo && !bench) {                                           // بيئة المعاينة فقط: بلا حساب، بحد يومي عام وحد لكل عنوان
    const ip = req.headers.get('cf-connecting-ip') || 'x', ih = b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + day)))).slice(0, 16);
    if (!await aiCount(db, 'ai.demo.' + day, AI.demoPerDay) || !await aiCount(db, 'ai.ip.' + day + '.' + ih, AI.demoIpPerDay)) return aiLim('وصلت للحد اليومي للتجربة. حاول غداً.');
  } else if (!demo) {
    const a = await authed(req, db, path, body); if (a.e) return a.e;
    if (mode === 'meds') { if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.md.' + a.id + '.' + day, AI.medsPerDay)) return aiLim('وصلت للحد اليومي لتحليل صور الأدوية (' + AI.medsPerDay + '). حاول غداً.'); }
    else if (mode === 'plan') { if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.pl.' + a.id + '.' + day, AI.planPerDay)) return aiLim('وصلت للحد اليومي للمخطِّط الذكي. حاول غداً.'); }
    else if (mode === 'lab') { if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.lab.' + a.id + '.' + day, AI.labPerDay)) return aiLim('وصلت للحد اليومي لقراءة الفحوص (' + AI.labPerDay + '). حاول غداً.'); }
    else if (mode === 'inbody' || mode === 'bodytx') { if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); const ib = mode === 'inbody'; if (!await aiCount(db, 'ai.' + (ib ? 'ib.' : 'bt.') + a.id + '.' + day, ib ? AI.inbodyPerDay : AI.bodytxPerDay)) return aiLim('وصلت للحد اليومي ل' + (ib ? 'قراءة أوراق InBody (' + AI.inbodyPerDay + ')' : 'تعليقات زنها بودي (' + AI.bodytxPerDay + ')') + '. حاول غداً.'); }
    else if (mode === 'tplan') { if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.tp.' + a.id + '.' + day, AI.tplanPerDay)) return aiLim('وصلت للحد اليومي لمخطِّط التمرين. حاول غداً.'); }
    else if (mode.startsWith('nc')) { if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.nc.' + a.id + '.' + day, AI.ncPerDay)) return aiLim('وصلت للحد اليومي لمساعد Nutrition Coffee (' + AI.ncPerDay + '). حاول غداً.'); }
    else if (mode === 'social') { if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.so.' + a.id + '.' + day, AI.socialPerDay)) return aiLim('وصلت للحد اليومي لـ«اكتب موضوعك» (' + AI.socialPerDay + '). حاول غداً.'); }
    else if (mode === 'recipe') { if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.r.' + a.id + '.' + day, AI.recipePerDay)) return aiLim('وصلت للحد اليومي للوصفات (' + AI.recipePerDay + '). حاول غداً.'); }
    else if (mode === 'meal') { if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.m.' + a.id + '.' + day, AI.mealPerDay)) return aiLim('وصلت للحد اليومي للمساعد الذكي (' + AI.mealPerDay + ' طلباً). حاول غداً.'); }      // 1.78 (ر3)
    else { if (!a.who || a.who.role !== 'c') return err(403, 'role', 'متاح لحسابات العملاء فقط');
    if (!await aiCount(db, 'ai.' + a.id + '.' + day, AI.perDay)) return aiLim('وصلت للحد اليومي للمساعد (' + AI.perDay + ' تحليلاً). حاول غداً.'); }
  }
  let ut = '', img = '', mime = '', note = '';
  if (mode === 'plan') {      // 1.84 (ر6): يوم واحد مُجهّل — الحصص وأسماء الأصناف المسموحة فقط
    const ms = (Array.isArray(J.meals) ? J.meals : []).slice(0, 8).map((m) => ({ key: aiStr(m && m.key, 16), name: aiStr(m && m.name, 30), type: aiStr(m && m.type, 2), groups: aiArr(m && m.groups, 13, 40), hint: aiStr(m && m.hint, 200),
      opts: Object.fromEntries(Object.entries((m && m.opts) || {}).slice(0, 13).map(([k, v]) => [aiStr(k, 30), aiArr(v, 14, 50)])), avoid_repeat: aiArr(m && m.avoid_repeat, 8, 50) })).filter((m) => m.key);
    if (!ms.length) return err(400, 'empty', 'لا وجبات للتخطيط'); J.meals = ms;
    ut = 'اليوم: ' + JSON.stringify({ meals: ms, likes: aiArr(J.likes, 15, 50), feedback: aiArr(J.feedback, 8, 160) });
  } else if (mode === 'lab') {       // 2.07: نص نتائج الفحص فقط بعد تجهيله عند الأخصائي، ويُنقّى هنا مرة ثانية؛ لا صورة ولا اسم
    const t = labScrub(J.text); if (t.replace(/\D/g, '').length < 2) return err(400, 'empty', 'لم يُقرأ في الفحص أي رقم'); ut = 'نص التقرير (مقروء آلياً وقد يحوي أخطاء):\n' + t;
    if (J.img) {                    // 2.07 (صور الجوال): قصاصة جدول النتائج وحده — يقصّها «زنها Pro» من تحت رأس التقرير (بلا الاسم) — لمزوّدَين لا يدرّبان على المدخلات: Groq وWorkers AI في حسابنا
      img = String(J.img); mime = String(J.mime || 'image/jpeg'); if (!/^image\/(jpeg|png|webp)$/.test(mime) || img.length > AI.img || !/^[A-Za-z0-9+/=]+$/.test(img)) return err(400, 'img', 'الصورة غير صالحة أو كبيرة جداً');
      note = 'مرفقة صورة جدول النتائج نفسه: انسخ الاسم والقيمة والوحدة والمدى من الصورة حرفياً كما طُبعت (النص أعلاه مساعد فقط وقد يخطئ). لا تخمّن رقماً غير واضح: اتركه.';
    }
  } else if (mode === 'inbody') {    // 2.30: نص الورقة بعد تجهيله عند الأخصائي ثم هنا مرة ثانية، وقصاصة الجدول اختيارية (بلا رأس الورقة) لطبقات الرؤية فقط
    const t = ibScrub(J.text); if (t.replace(/\D/g, '').length < 4 && !J.img) return err(400, 'empty', 'لم يُقرأ في الورقة أي رقم'); ut = 'نص ورقة النتائج (مقروء آلياً وقد يحوي أخطاء):\n' + (t || '—');
    if (J.img) { img = String(J.img); mime = String(J.mime || 'image/jpeg'); if (!/^image\/(jpeg|png|webp)$/.test(mime) || img.length > AI.img || !/^[A-Za-z0-9+/=]+$/.test(img)) return err(400, 'img', 'الصورة غير صالحة أو كبيرة جداً');
      note = 'مرفقة صورة جدول النتائج: انسخ الأرقام منها حرفياً كما طُبعت (النص أعلاه مساعد فقط وقد يخطئ). لا تخمّن رقماً غير واضح: اتركه null.'; }
  } else if (mode === 'bodytx') {    // 2.30: حقائق محسوبة فقط (أرقام وحالات وهدف) — بلا اسم ولا عمر ولا أي تعريف
    const F0 = J.facts && typeof J.facts === 'object' ? J.facts : {}, f = ibFacts(Object.fromEntries(['goal', 'sex', 'kpi', 'seg', 'chg', 'strat', 'flags', 'days', 'target'].filter((k) => k in F0).map((k) => [k, F0[k]])), 0); if (!f || !f.seg || !Object.keys(f.seg).length) return err(400, 'empty', 'لا حقائق للتعليق'); J._facts = f; ut = 'الحقائق: ' + JSON.stringify(f).slice(0, 3500);
  } else if (mode === 'tplan') {     // 2.06: مُجهّل تماماً — الهدف والمستوى والمكان والمعدات ومرشّحو المكتبة فقط؛ لا اسم ولا عمر ولا حالة صحية
    const P = J.prof || {}, pick1 = (v, L) => (L.includes(v) ? v : ''), LV = ['beg', 'int', 'adv'], seenD = new Set(); let budget = 300;      // سقف عام للمرشّحين (توكنات)
    const prof = { goal: pick1(P.goal, ['loss', 'gain', 'str', 'fit', 'end', 'keep', 'mob']), lvl: pick1(P.lvl, LV), place: pick1(P.place, ['home', 'gym', 'outdoor']), eqp: (Array.isArray(P.eqp) ? P.eqp : []).filter((x) => ['noeq', 'bands', 'dumbbells', 'machines'].includes(x)).slice(0, 4) };
    const days = (Array.isArray(J.days) ? J.days : []).slice(0, 7).map((d) => ({ d: Math.max(0, Math.min(6, Math.floor(+(d && d.d)) || 0)), slots: (Array.isArray(d && d.slots) ? d.slots : []).slice(0, 10).map((x) => ({ key: aiStr(x && x.key, 12), g: aiStr(x && x.g, 16),
      opts: (Array.isArray(x && x.opts) ? x.opts : []).slice(0, 12).filter((y) => y && /^wger:\d{1,6}$/.test(String(y.id))).slice(0, Math.max(0, budget)).map((y) => (budget--, { id: String(y.id), n: aiStr(y.n, 60), l: pick1(y.l, LV) })) })).filter((x) => x.key && x.opts.length) })).filter((d) => d.slots.length && !seenD.has(d.d) && seenD.add(d.d));
    if (!days.length) return err(400, 'empty', 'لا خانات للتخطيط'); J.days = days;
    ut = 'البرنامج: ' + JSON.stringify({ profile: prof, days });
  } else if (mode.startsWith('nc')) {    // 2.61 Nutrition Coffee: نص الصفحة من الكتاب والمقطع والسؤال — والتفريغ الصوتي فقط لمن وافق (يتحقق منه العميل والغرفة)
    const X = { book: aiStr(J.book, 120), p: Math.max(0, Math.min(9999, J.p | 0)), text: aiStr(J.text, 6000), q: aiStr(J.q, 600) };
    if (mode === 'ncask') { X.question = aiStr(J.question, 300); if (X.question.length < 2) return err(400, 'empty', 'اكتب سؤالك'); }
    if (mode === 'ncexp') X.level = ['beg', 'int', 'adv'].includes(J.level) ? J.level : 'int';
    if (mode === 'ncdeb') X.claim = aiStr(J.claim, 300);
    if (mode === 'ncboard') { X.ask = aiStr(J.ask, 300); X.tr = aiStr(J.tr, 3000); if (X.ask.length < 2 && X.tr.length < 10) return err(400, 'empty', 'اكتب المطلوب رسمه'); }
    if (mode === 'nclec') { X.title = aiStr(J.title, 120); X.tr = aiStr(J.tr, 40000); delete X.text; delete X.q; J._tmax = Math.max(0, Math.min(86400, aiF(J.tmax) || 0)); if (X.tr.length < 200) return err(400, 'empty', 'التفريغ لسه قصير. كمّل الفيديو شوية وجرّب تاني'); }
    else if (mode === 'ncsumc') { X.title = aiStr(J.title, 120); X.tr = aiStr(J.tr, 14000); X.n = Math.max(1, J.n | 0); X.of = Math.max(X.n, J.of | 0); delete X.text; delete X.q; J._t0 = Math.max(0, aiF(J.t0) || 0); J._tmax = Math.max(0, Math.min(86400, aiF(J.t1) || 0)); if (X.tr.length < 80) return err(400, 'empty', 'الجزء ده قصير'); }
    else if (mode === 'ncsum') { X.level = ['q', 'm', 'a'].includes(J.level) ? J.level : 'm'; X.notes = aiStr(J.notes, 36000); const M = J.meta || {}; X.meta = { title: aiStr(M.title, 160), lecturer: aiStr(M.lecturer, 80), dur: Math.max(0, Math.min(86400, aiF(M.dur) || 0)), lang: ['ar', 'en', 'mix'].includes(M.lang) ? M.lang : '' }; delete X.text; delete X.q; delete X.book; delete X.p; J._tmax = X.meta.dur || 86400; J.level = X.level; if (X.notes.length < 60) return err(400, 'empty', 'مفيش ملاحظات كفاية للملخص'); }
    else if (mode === 'nctrx') { const sg = (Array.isArray(J.segs) ? J.segs : []).slice(0, 60).map((z, k) => ({ i: k, x: aiStr(z && z.x, 400) })).filter((z) => z.x); let n = 0; X.segs = sg.filter((z) => (n += z.x.length) <= 7000); X.gl = (Array.isArray(J.gl) ? J.gl : []).slice(0, 40).map((g) => ({ en: aiStr(g && g.en, 60), ar: aiStr(g && g.ar, 60) })).filter((g) => g.en && g.ar); J._segs = X.segs; delete X.text; delete X.q; delete X.book; delete X.p; if (!X.segs.length) return err(400, 'empty', 'مفيش نص للترجمة'); }
    else if (mode === 'ncnotes') { X.topic = aiStr(J.topic, 300); X.tr = aiStr(J.tr, 8000); X.hl = aiArr(J.hl, 30, 200); delete X.text; if (X.tr.length < 20 && !X.hl.length) return err(400, 'empty', 'لسه مفيش كلام كفاية للملاحظات'); }
    else if (X.text.length < 20 && X.q.length < 4 && !(X.ask && X.ask.length > 1)) return err(400, 'empty', 'مفيش نص في الصفحة دي (ممكن تكون صورة ممسوحة)');
    J._src = [X.text || '', X.q || '', X.tr || '', (X.hl || []).join(' '), X.notes || '', (X.segs || []).map((z) => z.x).join(' ')].join(' '); J.p = X.p; J.level = X.level; ut = 'المدخل: ' + JSON.stringify(X);
  } else if (mode === 'social') {    // 2.54: الموضوع والنبرة وخانات التصميم (أدوار وأطوال ونص القالب) وحقائق اختارها الأخصائي — بلا أي بيانات عن العملاء
    const topic = aiStr(J.topic, 160); if (topic.length < 2) return err(400, 'empty', 'اكتب الموضوع');
    const fs = (Array.isArray(J.fields) ? J.fields : []).slice(0, 40).map((f) => ({ id: aiStr(f && f.id, 40), role: aiStr(f && f.role, 30), max: Math.max(4, Math.min(240, Math.round(+(f && f.max) || 40))), lines: Math.max(1, Math.min(8, Math.round(+(f && f.lines) || 1))), old: aiStr(f && f.old, 240) })).filter((f) => /^[\w.-]+$/.test(f.id));
    if (!fs.length) return err(400, 'empty', 'لا خانات للكتابة'); J._fields = fs;
    ut = 'الطلب: ' + JSON.stringify({ topic, tone: ['warm', 'pro', 'fun'].includes(J.tone) ? J.tone : 'warm', fields: fs, keep: aiArr(J.keep, 20, 240), facts: aiArr(J.facts, 6, 160), alt: Math.max(0, Math.min(20, Math.round(+J.alt || 0))) });      // alt: «اقتراح تاني» طلب مختلف (لا يرجع من الذاكرة المؤقتة)
  } else if (mode === 'recipe') {    // 1.80 (ر5): اسم الطبق ونوع الوجبة وأسماء أصناف القاعدة القريبة فقط (بلا أي بيانات عن العميل)
    const dish = aiStr(J.dish, 60); if (dish.length < 2) return err(400, 'empty', 'اكتب اسم الطبق');
    ut = 'الطلب: ' + JSON.stringify({ dish, meal: aiStr(J.meal, 30), foods: aiArr(J.foods, 80, 70) }); J.dish = dish;
  } else if (mode === 'meal') {      // 1.78 (ر3): وصف الوجبات فقط (مُجهّل: بلا اسم ولا جوال ولا أرقام)
    const ms = (Array.isArray(J.meals) ? J.meals : []).slice(0, 24).map((m) => ({ key: aiStr(m && m.key, 12), name: aiStr(m && m.name, 40), kind: m && m.kind === 'snack' ? 'snack' : 'main', desc: aiStr(m && m.desc, 400) })).filter((m) => m.key);
    if (!ms.length || !ms.some((m) => m.desc) && !aiStr(J.notes, 400)) return err(400, 'empty', 'اكتب وصفاً لوجبة واحدة على الأقل');
    ut = 'الطلب: ' + JSON.stringify({ meals: ms, notes: aiStr(J.notes, 400) }); J.meals = ms;
  } else if (mode === 'mealqa') {   // 2.29: الوجبة (أسماء أطعمة وكميات) والسؤال وردود الأخصائي فقط
    const q = aiStr(J.q, 300); if (q.length < 2) return err(400, 'empty', 'اكتب سؤالك');
    const X = J.ctx || {}, lines = (Array.isArray(X.lines) ? X.lines : []).slice(0, 12).map((l) => ({ t: aiStr(l && l.t, 80), alts: aiArr(l && l.alts, 8, 60) })).filter((l) => l.t);
    ut = 'الوجبة: ' + JSON.stringify({ meal: aiStr(X.meal, 30), lines, no: aiArr(X.no, 20, 40), faq: (Array.isArray(X.faq) ? X.faq : []).slice(0, 8).map((f) => ({ q: aiStr(f && f.q, 120), a: aiStr(f && f.a, 300) })), q });
  } else if (mode === 'fridge') {   // 2.29: صورة + وجبات اليوم (أسماء أطعمة وكميات)
    img = String(J.img || ''); mime = String(J.mime || 'image/jpeg');
    if (!/^image\/(jpeg|png|webp)$/.test(mime) || !img || img.length > AI.img || !/^[A-Za-z0-9+/=]+$/.test(img)) return err(400, 'img', 'الصورة غير صالحة أو كبيرة جداً');
    const ms = (Array.isArray(J.meals) ? J.meals : []).slice(0, 8).map((m) => ({ key: aiStr(m && m.key, 8), name: aiStr(m && m.name, 30), lines: aiArr(m && m.lines, 12, 80) })).filter((m) => m.key && m.lines.length);
    if (!ms.length) return err(400, 'empty', 'لا وجبات في خطة اليوم'); J._keys = ms.map((m) => m.key); ut = 'وجبات اليوم: ' + JSON.stringify(ms);
  } else if (mode === 'dine') {     // 2.28: صورة المنيو + الوجبة المخططة (أسماء أطعمة وكمياتها فقط) — بلا اسم ولا وزن ولا حالة صحية
    img = String(J.img || ''); mime = String(J.mime || 'image/jpeg');
    if (!/^image\/(jpeg|png|webp)$/.test(mime) || !img || img.length > AI.img || !/^[A-Za-z0-9+/=]+$/.test(img)) return err(400, 'img', 'الصورة غير صالحة أو كبيرة جداً');
    const X = J.ctx || {}; ut = 'وجبة المستخدم: ' + JSON.stringify({ meal: aiStr(X.meal, 30), lines: aiArr(X.lines, 12, 80), no: aiArr(X.no, 20, 40) });
    if (J.text) note = 'ملاحظة المستخدم: ' + aiStr(J.text, 200);
  } else if (mode === 'text' || ((mode === 'supp' || mode === 'herb') && !J.img)) { const t = aiStr(J.text, AI.text); if (t.length < 2) return err(400, 'empty', mode === 'supp' ? 'اكتب اسم المكمّل وجرعته' : mode === 'herb' ? 'اكتب اسم العشب' : 'اكتب وصف وجبتك'); ut = (mode === 'supp' ? 'المكمّل كما وصفه المستخدم: ' : mode === 'herb' ? 'اسم العشب كما كتبه المستخدم: ' : 'الوصف: ') + t; }
  else {
    img = String(J.img || ''); mime = String(J.mime || 'image/jpeg');
    if (!/^image\/(jpeg|png|webp)$/.test(mime) || !img || img.length > AI.img || !/^[A-Za-z0-9+/=]+$/.test(img)) return err(400, 'img', 'الصورة غير صالحة أو كبيرة جداً');
    if (J.text) note = 'ملاحظة المستخدم: ' + aiStr(J.text, 200);
  }
  const route = env.AI_ROUTE === '1';
  let order = route ? String(env['AI_ORDER_' + mode.toUpperCase()] || '').split(',').map((x) => x.trim()).filter((x) => AI_PV[x]) : ['gl', 'gl'];      // بلا الموزّع: Gemini وحده بمحاولة ثانية (كما في 1.28)
  if (route && !order.length) order = AI_ORD[mode];
  if (bench && AI_PV[J.prov]) order = [J.prov];
  if ((mode === 'lab' || mode === 'inbody') && img) order = AI_ORD.labv.concat(order.filter((p) => !AI_ORD.labv.includes(p)));      // الصورة لطبقات الرؤية أولاً، ثم النص وحده لبقية الطبقات
  order = order.filter((p) => (!img || !AI_PV[p].txt) && (AI_PV[p].k === 'cf' ? !!(env.AI && env.AI.run) : !!env[AI_PV[p].key]));
  if (!order.length) return err(503, 'noai', 'المساعد الذكي غير مفعّل بعد');
  const ck = route && mode !== 'lab' && mode !== 'inbody' && mode !== 'bodytx' && !(bench && J.nocache) ? 'aic.' + b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(mode + '|' + ut.replace(/\s+/g, ' ').trim().toLowerCase() + '|' + note + '|' + img)))).slice(0, 32) : '';
  if (ck) {                                                       // طبقة 0: نتيجة طلب مطابق (نفس النص بعد التطبيع أو نفس الصورة) خلال 30 يوماً — بلا أي بيانات عن العميل
    const h = await one(db, 'SELECT v FROM kv WHERE k = ?', ck), i = h ? h.v.indexOf('|') : -1;
    if (i > 0 && +h.v.slice(0, i) > Date.now() - AI.cacheDays * 864e5) { try { const o = JSON.parse(h.v.slice(i + 1)); await aiTick(db, 'cache', day); return json(Object.assign(o, { cached: 1 })); } catch { /* تالفة: تُعاد */ } }
  }
  const t0 = Date.now(); let best = null, busy = 0, cfg = 0, net = 0, why = '';
  for (let i = 0; i < order.length; i++) {
    const p = order[i]; if (route && (AI.cool[p] || 0) > Date.now() && order.slice(i + 1).some((x) => (AI.cool[x] || 0) <= Date.now())) continue;      // مشغول منذ قليل: يُتجاوز ما دام غيره متاحاً
    const left = AI.budget - (Date.now() - t0); if (left < 5000) break;
    const lk = mode === 'lab' || mode === 'inbody', vis = !lk || AI_ORD.labv.includes(p), im = vis ? img : '', nt = vis ? note : ''; J._vis = !!(lk && im);      // الفحوص: الصورة لطبقات الرؤية فقط
    let r; try { r = await aiCall(p, env, mode, ut, im, mime, nt, Math.min(left, AI.timeout)); } catch { r = { st: 0 }; net = 1; }
    if (r.st === 429) { busy = 1; AI.cool[p] = Date.now() + 60000; if (!route) break; continue; }
    if (r.st === 404 && p !== 'gl') { AI.cool[p] = Date.now() + 6 * 3600000; continue; }      // 1.48: نموذج غير موجود لدى المزوّد ← يُتجاوز 6 ساعات (الطبقات تضبط نفسها)
    if (r.st === 400 || r.st === 401 || r.st === 403) cfg = 1;
    if (!r.o) continue;
    await aiTick(db, p, day);
    const c = aiClean(mode, r.o, J), g = route ? aiGuard(mode, c) : '';
    const out = Object.assign({ mode, est: true }, c, route ? { prov: p } : {}, img && AI_PV[p].k !== 'gem' ? { backup: 1 } : {});
    if (!g) { if (ck && c.ok) await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', ck, Date.now() + '|' + JSON.stringify(out)); return json(out); }
    if (!best) best = out; why = g;                               // حارس الجودة رفضها: يُجرَّب المزوّد التالي، وتبقى هذه إن لم يوجد أفضل
  }
  if (best) return json(Object.assign(best, { guard: why }));
  if (busy) return err(429, 'aibusy', 'المساعد مشغول الآن. حاول بعد دقيقة.');
  if ((net || Date.now() - t0 >= AI.timeout) && !cfg) return err(504, 'aitime', 'استغرق التحليل وقتاً طويلاً. حاول مرة أخرى.');
  return err(502, 'aierr', cfg && !route ? 'تعذّر الاتصال بالمساعد (إعداد المفتاح).' : 'تعذّر التحليل الآن. حاول مرة أخرى.');
}
// 1.80 (ر5) صورة توضيحية للوصفة — قرار المالك 2026-11-28: Cloudflare FLUX أساساً، وPixabay احتياطاً (إن نفدت الحصة أو تعطّل)، ولا صورة خاطئة أبداً
const IMG_FOOD = ['food', 'dish', 'meal', 'plate', 'bowl', 'breakfast', 'lunch', 'dinner', 'salad', 'soup', 'cuisine', 'cooking', 'vegetable', 'meat', 'bread', 'rice', 'pasta', 'beans', 'chicken', 'fish', 'dessert', 'snack', 'healthy', 'delicious', 'stew', 'egg', 'cheese', 'yogurt', 'fruit'];
const b64buf = (ab) => { const u = new Uint8Array(ab); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
export function imgPick(hits, q) {      // صورة Pixabay تُقبل فقط إن كانت وسومها طعاماً (اختبار المفتاح: «foul medames» أعاد كرة قدم)
  const qw = String(q || '').toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3);
  return (Array.isArray(hits) ? hits : []).map((h) => { const t = String(h && h.tags || '').toLowerCase(), food = IMG_FOOD.filter((w) => t.includes(w)).length, rel = qw.filter((w) => t.includes(w)).length; return { h, food, rel }; })
    .filter((x) => x.food >= 1 && x.h.webformatURL && !/\b(football|soccer|sport|ball|player|person|woman|man|girl|boy)\b/.test(String(x.h.tags || '').toLowerCase())).sort((a, b) => (b.rel - a.rel) || (b.food - a.food))[0] || null;
}
async function aiImg(req, env, db, path, body, J) {
  const day = new Date().toISOString().slice(0, 10), demo = env.AI_DEMO === '1' && J.demo === 1, bench = demo && !!env.AI_BENCH && J.bench === env.AI_BENCH;
  const q = String(J.prompt || '').replace(/[^A-Za-z0-9 ,.'()-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160); if (q.length < 3) return err(400, 'empty', 'لا وصف للصورة');
  if (demo && !bench) { if (!await aiCount(db, 'ai.demo.' + day, AI.demoPerDay)) return aiLim('وصلت للحد اليومي للتجربة. حاول غداً.'); }
  else if (!demo) { const a = await authed(req, db, path, body); if (a.e) return a.e; if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.i.' + a.id + '.' + day, AI.imgPerDay)) return aiLim('وصلت للحد اليومي للصور (' + AI.imgPerDay + '). حاول غداً.'); }
  const want = bench && J.src === 'pixabay' ? 'pixabay' : '';
  if (!want && env.AI && env.AI.run && await aiCount(db, 'ai.img.' + day, AI.imgAll)) {
    try {
      const r = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', { prompt: 'Appetizing realistic food photograph of ' + q + ', served and plated, top-down view, soft natural light, no text, no people, no hands', steps: 4 });
      if (r && r.image) { await aiTick(db, 'flux', day); return json({ ok: true, src: 'flux', mime: 'image/jpeg', img: r.image, credit: 'صورة توضيحية مولّدة' }); }
    } catch { /* نفدت الحصة أو تعطّل: Pixabay */ }
  }
  if (!env.PIXABAY_API_KEY) return json({ ok: false, reason: 'لا صورة الآن' });
  try {
    const r = await fetch('https://pixabay.com/api/?key=' + encodeURIComponent(env.PIXABAY_API_KEY) + '&q=' + encodeURIComponent(q.split(/\s+/).slice(0, 6).join(' ')) + '&image_type=photo&category=food&safesearch=true&per_page=20');
    const j = r.ok ? await r.json() : null, pick = j && imgPick(j.hits, q); if (!pick) return json({ ok: false, reason: 'لم أجد صورة مناسبة للطبق؛ تبقى الوصفة بلا صورة' });
    const ir = await fetch(pick.h.webformatURL); if (!ir.ok) return json({ ok: false, reason: 'تعذّر تحميل الصورة' });
    const ab = await ir.arrayBuffer(); if (ab.byteLength > 1500000) return json({ ok: false, reason: 'الصورة كبيرة' });
    await aiTick(db, 'pixabay', day); return json({ ok: true, src: 'pixabay', mime: ir.headers.get('content-type') || 'image/jpeg', img: b64buf(ab), credit: 'Pixabay — ' + String(pick.h.user || '').slice(0, 40), link: String(pick.h.pageURL || '').slice(0, 200) });
  } catch { return json({ ok: false, reason: 'تعذّر جلب صورة الآن' }); }
}
// 1.82 استيراد مكوّن غير موجود من قاعدة أطعمة خارجية (طلب المالك 2026-11-28): USDA FoodData Central أساساً، وOpen Food Facts احتياطاً.
// المدخل اسم المكوّن فقط (بيانات غذائية عامة، بلا أي معلومة عن العميل). المخرج لكل 100 جم + المقاييس المنزلية + الفئة؛ والتحويل إلى الحصص في زنها Pro.
// ذاكرة مشتركة 90 يوماً في D1 (kv) فلا يُبحث عن المكوّن نفسه مرتين.
const FDC_N = { k: ['208', '957', '958'], c: ['205'], p: ['203'], f: ['204'], fi: ['291'], su: ['269', '2000'], na: ['307'] };
export function fdcPer100(nuts) {      // مغذيات USDA (بحث أو تفاصيل) ← لكل 100 جم
  const by = {}; (Array.isArray(nuts) ? nuts : []).forEach((x) => { const num = String(x.nutrientNumber || (x.nutrient && x.nutrient.number) || ''), v = x.value != null ? x.value : x.amount; if (num && v != null && by[num] == null) by[num] = +v; });
  const g = (k) => { for (const n of FDC_N[k]) if (by[n] != null && isFinite(by[n])) return by[n]; return null; };
  const o = { k: g('k'), c: g('c'), p: g('p'), f: g('f'), fi: g('fi') || 0, su: g('su') || 0, na: g('na') || 0 }; if (o.c == null || o.p == null || o.f == null) return null;
  if (o.k == null || !(o.k > 0)) o.k = Math.round(4 * o.c + 4 * o.p + 9 * o.f); return o;
}
export function fdcPortions(ps) {      // foodPortions ← [{u: cup|tbsp|tsp|piece, g}] (وزن الوحدة الواحدة)
  const out = {}; (Array.isArray(ps) ? ps : []).forEach((x) => {
    const t = [x.measureUnit && x.measureUnit.name, x.modifier, x.portionDescription].filter(Boolean).join(' ').toLowerCase(), am = +x.amount || 1, gw = +x.gramWeight; if (!(gw > 0)) return;
    const u = /\btbsp\b|tablespoon/.test(t) ? 'tbsp' : /\btsp\b|teaspoon/.test(t) ? 'tsp' : /\bcup\b/.test(t) ? 'cup' : /\b(piece|medium|large|small|whole|slice|fruit|egg|item|each)\b/.test(t) ? 'piece' : '';
    if (u && !out[u]) out[u] = Math.round(gw / am * 10) / 10;
  }); return Object.keys(out).map((u) => ({ u, g: out[u] }));
}
async function foodLookup(req, env, db, path, body, J) {
  const day = new Date().toISOString().slice(0, 10), demo = env.AI_DEMO === '1' && J.demo === 1, bench = demo && !!env.AI_BENCH && J.bench === env.AI_BENCH;
  const q = aiStr(J.q, 50).replace(/[0-9٠-٩]/g, '').trim(); if (q.length < 2) return err(400, 'empty', 'اكتب اسم المكوّن');
  if (demo && !bench) { if (!await aiCount(db, 'ai.demo.' + day, AI.demoPerDay)) return aiLim('وصلت للحد اليومي للتجربة. حاول غداً.'); }
  else if (!demo) { const a = await authed(req, db, path, body); if (a.e) return a.e; if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.fl.' + a.id + '.' + day, AI.lookPerDay)) return aiLim('وصلت للحد اليومي لاستيراد المكونات (' + AI.lookPerDay + '). حاول غداً.'); }
  const ck = 'fl.' + b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(q.replace(/\s+/g, ' ').toLowerCase())))).slice(0, 24);
  if (!(bench && J.nocache)) { const h = await one(db, 'SELECT v FROM kv WHERE k = ?', ck), i = h ? h.v.indexOf('|') : -1; if (i > 0 && +h.v.slice(0, i) > Date.now() - 90 * 864e5) { try { return json(Object.assign(JSON.parse(h.v.slice(i + 1)), { cached: 1 })); } catch { /* تُعاد */ } } }
  // 1) الاسم الإنجليزي والفئة (الموزّع نفسه)
  let tr = null; for (const p of ['gl', 'groq', 'zai']) { if (!env[AI_PV[p].key]) continue; let r; try { r = await aiCall(p, env, 'fname', 'المكوّن: ' + q, '', '', '', 15000); } catch { continue; } if (!r || !r.o) continue; const c = aiClean('fname', r.o, J); if (!aiGuard('fname', c)) { tr = c; break; } }
  if (!tr && /^[A-Za-z ,.'-]{3,}$/.test(q)) tr = { en: q, ar: '', cat: 'mixed', state: '' }; if (!tr) return json({ ok: false, reason: 'تعذّر فهم اسم المكوّن الآن' });
  if (tr.cat === 'free') { const out = { ok: true, q, ar: tr.ar || '', syn: tr.syn || [], en: tr.en, cat: 'free', src: 'rule', per100: null, portions: [] }; await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', ck, Date.now() + '|' + JSON.stringify(out)); return json(out); }
  // 2) USDA (Foundation وSR Legacy فقط: بيانات مختبرية موثّقة)؛ والنموذج يختار المكوّن نفسه من النتائج
  const diag = {}, key = env.USDA_API_KEY || 'DEMO_KEY';
  const usdaFind = async (term, label) => {
    try {
      const r = await fetch('https://api.nal.usda.gov/fdc/v1/foods/search?api_key=' + encodeURIComponent(key) + '&query=' + encodeURIComponent(term) + '&dataType=' + encodeURIComponent('Foundation,SR Legacy') + '&pageSize=10'); diag['usda_' + label] = r.status;
      const j = r.ok ? await r.json() : null, hits = j ? (j.foods || []).map((f) => ({ f, per: fdcPer100(f.foodNutrients) })).filter((x) => x.per).slice(0, 8) : []; if (!hits.length) return null;
      const opts = hits.map((x) => String(x.f.description || '').slice(0, 90)), J2 = { options: opts }; let pick = null;
      for (const p of ['gl', 'groq', 'zai']) { if (!env[AI_PV[p].key]) continue; let rr; try { rr = await aiCall(p, env, 'fpick', 'q: ' + q + ' | en: ' + term + ' | options: ' + JSON.stringify(opts.map((o, i) => i + ': ' + o)), '', '', '', 15000); } catch { continue; } if (rr && rr.o) { pick = aiClean('fpick', rr.o, J2); break; } }
      const hit = pick ? (pick.i >= 0 ? hits[pick.i] : null) : hits[0]; if (!hit) { diag['pick_' + label] = -1; return null; }
      let portions = []; try { const d = await fetch('https://api.nal.usda.gov/fdc/v1/food/' + hit.f.fdcId + '?api_key=' + encodeURIComponent(key)); if (d.ok) portions = fdcPortions((await d.json()).foodPortions); } catch { /* بلا مقاييس */ }
      return { ok: true, q, en: tr.en, cat: tr.cat, state: tr.state, src: 'usda', id: String(hit.f.fdcId), name: String(hit.f.description || '').slice(0, 120), per100: hit.per, portions, tbsp_g: tr.tbsp_g || 0, link: 'https://fdc.nal.usda.gov/food-details/' + hit.f.fdcId + '/nutrients' };
    } catch { diag['usda_' + label] = 'net'; return null; }
  };
  let out = await usdaFind(tr.en, 'en');
  // 3) Open Food Facts (منتجات معلّبة): البحث الحديث ← النموذج يختار المنتج المطابق ← قيمه بالرمز (واجهة البحث القديمة تعطي 503)
  if (!out) try {
    const UA = { headers: { 'user-agent': 'ZenhaPro/1.82 (nutrition app)' } }, r = await fetch('https://search.openfoodfacts.org/search?q=' + encodeURIComponent(tr.en) + '&page_size=8&fields=code,product_name', UA); diag.off = r.status;
    const hits = r.ok ? ((await r.json()).hits || []).filter((h) => h && h.code && h.product_name).slice(0, 8) : [];
    if (hits.length) {
      const opts = hits.map((h) => String(h.product_name).slice(0, 80)), J2 = { options: opts }; let pick = null;
      for (const pv of ['gl', 'groq', 'zai']) { if (!env[AI_PV[pv].key]) continue; let rr; try { rr = await aiCall(pv, env, 'fpick', 'q: ' + q + ' | en: ' + tr.en + ' | options: ' + JSON.stringify(opts.map((o, i) => i + ': ' + o)), '', '', '', 15000); } catch { continue; } if (rr && rr.o) { pick = aiClean('fpick', rr.o, J2); break; } }
      const order = pick ? (pick.i >= 0 ? [pick.i] : []) : hits.map((_, i) => i);
      for (const i of order.slice(0, 3)) {
        const pr = await fetch('https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(hits[i].code) + '?fields=product_name,nutriments', UA); if (!pr.ok) continue;
        const P = (await pr.json()).product || {}, n = P.nutriments || {}; if (n['carbohydrates_100g'] == null || n['proteins_100g'] == null || n['fat_100g'] == null) continue;
        const c = +n['carbohydrates_100g'], pp = +n['proteins_100g'], f = +n['fat_100g'];
        out = { ok: true, q, en: tr.en, cat: tr.cat, state: tr.state, src: 'off', id: String(hits[i].code), name: String(P.product_name || hits[i].product_name).slice(0, 120), per100: { k: +n['energy-kcal_100g'] || Math.round(4 * c + 4 * pp + 9 * f), c, p: pp, f, fi: +n['fiber_100g'] || 0, su: +n['sugars_100g'] || 0, na: Math.round((+n['sodium_100g'] || 0) * 1000) }, portions: [], tbsp_g: tr.tbsp_g || 0, link: 'https://world.openfoodfacts.org/product/' + encodeURIComponent(hits[i].code) };
        break;
      }
    }
  } catch { diag.off = 'net'; }
  // 4) الأقرب غذائياً (مثل: فريكة ← برغل جاف): يُضاف «تقريبي» حتى لا تتعطل الوصفة
  if (!out && tr.near && tr.near.toLowerCase() !== tr.en.toLowerCase()) { out = await usdaFind(tr.near, 'near'); if (out) out.near = tr.near; }
  if (!out) return json({ ok: false, q, en: tr.en, reason: 'لم أجده في USDA ولا Open Food Facts', diag });
  out.ar = tr.ar || ''; out.syn = tr.syn || [];
  await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', ck, Date.now() + '|' + JSON.stringify(out)); await aiTick(db, 'fl.' + out.src, day);
  return json(out);
}
// 1.86 معلومات الدواء للأخصائي: RxNorm (توحيد الاسم) ← نشرة FDA الرسمية (openFDA) ← تلخيص عربي من النشرة فقط؛ وبلا نشرة: من الذكاء الاصطناعي ويُعلَّم.
// المدخل اسم الدواء أو مادته الفعالة فقط (لا شيء عن العميل). ذاكرة مشتركة 90 يوماً.
export function fdaPick(results, ing) {      // نشرة بمكوّن واحد يطابق المادة الفعالة أولاً (لا المركّبات)
  const w = String(ing || '').toLowerCase().split(/\s+/)[0]; const L = (Array.isArray(results) ? results : []).map((r) => ({ r, g: String(((r.openfda || {}).generic_name || [''])[0]).toLowerCase() }));
  return (L.find((x) => x.g.includes(w) && !/ and |,|\//.test(x.g)) || L.find((x) => x.g.includes(w)) || L[0] || {}).r || null;
}
export function fdaText(r) {
  const sec = (k) => (Array.isArray(r[k]) ? r[k].join(' ') : '').replace(/\s+/g, ' ').trim();
  return [['آلية العمل', sec('mechanism_of_action') || sec('clinical_pharmacology')], ['الاستعمال', sec('dosage_and_administration')], ['التداخلات', sec('drug_interactions')], ['تحذيرات', sec('warnings_and_cautions') || sec('warnings')], ['آثار جانبية', sec('adverse_reactions')], ['للمريض', sec('information_for_patients') || sec('patient_counseling_information')]]
    .filter((x) => x[1]).map((x) => x[0] + ': ' + x[1].slice(0, 1300)).join('\n').slice(0, 7000);
}
// 1.98 (المحطة): المدى المرجعي لقياس جديد يكتبه الأخصائي — الاسم الرسمي ورمزه من قاعدة LOINC (المكتبة الوطنية الأمريكية للطب) ورابط MedlinePlus إن وُجد، والمسودة من Groq ثم GLM (لا جيميناي، طلب المالك)، ولا تُعتمد إلا بموافقة الأخصائي في التطبيق
async function loincFind(term) {
  try { const r = await fetch('https://clinicaltables.nlm.nih.gov/api/loinc_items/v3/search?type=question&maxList=3&df=LOINC_NUM,text&terms=' + encodeURIComponent(term)), j = r.ok ? await r.json() : null, row = j && j[3] && j[3][0];
    return row ? { code: String(row[0] || '').replace(/[^0-9-]/g, '').slice(0, 12), name: String(row[1] || '').slice(0, 160) } : null; } catch { return null; }
}
async function mlpLink(code) {
  if (!code) return '';
  try { const r = await fetch('https://connect.medlineplus.gov/service?mainSearchCriteria.v.cs=2.16.840.1.113883.6.1&mainSearchCriteria.v.c=' + encodeURIComponent(code) + '&knowledgeResponseType=application/json&informationRecipient.languageCode.c=en'), j = r.ok ? await r.json() : null, e = j && j.feed && (j.feed.entry || [])[0], l = e && (e.link || [])[0];
    const u = String(l && l.href || ''); return /^https:\/\/[a-z0-9.-]*(medlineplus|nlm\.nih)\.gov\//.test(u) ? u : ''; } catch { return ''; }
}
async function labRef(req, env, db, path, body, J) {
  const day = new Date().toISOString().slice(0, 10), q = String(J.q || '').replace(/[^A-Za-z0-9؀-ۿ +\-,.()/%]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60); if (q.length < 2) return err(400, 'empty', 'اكتب اسم القياس أو التحليل');
  const demo = env.AI_DEMO === '1' && J.demo === 1; let who = 'demo';
  if (demo) { if (!await aiCount(db, 'ai.demo.' + day, AI.demoPerDay)) return aiLim('وصلت للحد اليومي للتجربة. حاول غداً.'); }
  else { const a = await authed(req, db, path, body); if (a.e) return a.e; if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); who = a.id; }
  const ck = 'lr.' + b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(q.toLowerCase())))).slice(0, 24);
  const h = await one(db, 'SELECT v FROM kv WHERE k = ?', ck), i = h ? h.v.indexOf('|') : -1; if (i > 0 && +h.v.slice(0, i) > Date.now() - 90 * 864e5) { try { return json(Object.assign(JSON.parse(h.v.slice(i + 1)), { cached: 1 })); } catch { /* تُعاد */ } }
  if (!demo && !await aiCount(db, 'ai.lr.' + who + '.' + day, AI.labRefPerDay)) return aiLim('وصلت للحد اليومي لإضافة القياسات. حاول غداً.');
  let lc = /^[A-Za-z]/.test(q) ? await loincFind(q) : null, out = null;
  for (const p of ['groq', 'zai']) { if (!env[AI_PV[p].key]) continue; let r; try { r = await aiCall(p, env, 'labref', 'القياس: ' + q + (lc ? '\nالاسم في LOINC: ' + lc.name + ' (' + lc.code + ')' : ''), '', '', '', 25000); } catch { continue; } if (!r || !r.o) continue; const c = aiClean('labref', r.o, J); if (!aiGuard('labref', c)) { out = Object.assign(c, { pv: p }); break; } }
  if (!out) return json({ ok: false, reason: 'تعذّر الوصول لمعلومات هذا القياس الآن' });
  if (!out.ok) return json(out);
  if (!lc && out.en) lc = await loincFind(out.en);
  Object.assign(out, { q, loinc: lc ? lc.code : '', loincName: lc ? lc.name : '', link: lc ? await mlpLink(lc.code) : '', src: lc ? 'loinc' : 'ai' });
  await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', ck, Date.now() + '|' + JSON.stringify(out)); return json(out);
}
async function medInfo(req, env, db, path, body, J) {
  const day = new Date().toISOString().slice(0, 10), demo = env.AI_DEMO === '1' && J.demo === 1, bench = demo && !!env.AI_BENCH && J.bench === env.AI_BENCH;
  const g0 = String(J.generic || J.name || '').replace(/[^A-Za-z0-9؀-ۿ +\-,.()/]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80), kind = ['drug', 'supp', 'herb'].includes(J.kind) ? J.kind : 'drug'; if (g0.length < 2) return err(400, 'empty', 'اكتب اسم الدواء');
  if (demo && !bench) { if (!await aiCount(db, 'ai.demo.' + day, AI.demoPerDay)) return aiLim('وصلت للحد اليومي للتجربة. حاول غداً.'); }
  else if (!demo) { const a = await authed(req, db, path, body); if (a.e) return a.e; if (!a.who || a.who.role !== 'd') return err(403, 'role', 'متاح للأخصائيين فقط'); if (!await aiCount(db, 'ai.mi.' + a.id + '.' + day, AI.medInfoPerDay)) return aiLim('وصلت للحد اليومي لمعلومات الأدوية. حاول غداً.'); }
  const ck = 'md.' + b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(kind + '|' + g0.toLowerCase())))).slice(0, 24);
  if (!(bench && J.nocache)) { const h = await one(db, 'SELECT v FROM kv WHERE k = ?', ck), i = h ? h.v.indexOf('|') : -1; if (i > 0 && +h.v.slice(0, i) > Date.now() - 90 * 864e5) { try { return json(Object.assign(JSON.parse(h.v.slice(i + 1)), { cached: 1 })); } catch { /* تُعاد */ } } }
  let ing = /^[A-Za-z]/.test(g0) ? g0 : '', label = null, link = '', diag = {};
  if (kind === 'drug' && ing) {
    try { const r = await fetch('https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term=' + encodeURIComponent(ing.split('+')[0].trim()) + '&maxEntries=1'), j = r.ok ? await r.json() : null, cid = j && j.approximateGroup && (j.approximateGroup.candidate || [])[0] && j.approximateGroup.candidate[0].rxcui;
      if (cid) { const r2 = await fetch('https://rxnav.nlm.nih.gov/REST/rxcui/' + cid + '/related.json?tty=IN'), j2 = r2.ok ? await r2.json() : null, ins = ((((j2 || {}).relatedGroup || {}).conceptGroup || [])[0] || {}).conceptProperties || []; if (ins.length) ing = ins.map((x) => x.name).join(' + '); } diag.rx = r.status; } catch { diag.rx = 'net'; }
    try { const first = ing.split('+')[0].trim(), r = await fetch('https://api.fda.gov/drug/label.json?search=' + encodeURIComponent('openfda.generic_name:"' + first + '"') + '&limit=10' + (env.FDA_API_KEY ? '&api_key=' + encodeURIComponent(env.FDA_API_KEY) : '')); diag.fda = r.status;
      const j = r.ok ? await r.json() : null, pick = j && fdaPick(j.results, first); if (pick) { label = fdaText(pick); if (pick.set_id) link = 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=' + encodeURIComponent(pick.set_id); } } catch { diag.fda = 'net'; }
  }
  const ut = 'الدواء: ' + g0 + (ing && ing !== g0 ? ' (المادة الفعالة: ' + ing + ')' : '') + ' — النوع: ' + kind + (label ? '\nالنشرة الرسمية:\n' + label : '\nلا توجد نشرة رسمية متاحة.');
  let out = null; for (const p of ['gl', 'groq', 'zai']) { if (!env[AI_PV[p].key]) continue; let r; try { r = await aiCall(p, env, 'medinfo', ut, '', '', '', 25000); } catch { continue; } if (!r || !r.o) continue; const c = aiClean('medinfo', r.o, J); if (!aiGuard('medinfo', c)) { out = Object.assign({ prov: p }, c); break; } }
  if (!out) return json({ ok: false, reason: 'تعذّر تلخيص معلومات الدواء الآن', diag });
  Object.assign(out, { ok: true, q: g0, ing: ing || '', src: label ? 'label' : 'ai', link });
  await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', ck, Date.now() + '|' + JSON.stringify(out)); return json(out);
}
// 1.58 (المحطة 1.29) الموزّع: عدة مزوّدين بالتناوب حين env.AI_ROUTE='1' — المفاتيح أسرار على الخادم فقط
const AI_PV = {
  gl: { k: 'gem', key: 'GEMINI_API_KEY' },                                                  // Gemini Flash-Lite (الأساسي)
  gf: { k: 'gem', key: 'GEMINI_API_KEY', m: 'gemini-3.5-flash' },                          // Gemini Flash: حدّ يومي مستقل
  groq: { k: 'oai', key: 'GROQ_API_KEY', m: 'qwen/qwen3.8-27b', u: 'https://api.groq.com/openai/v1/chat/completions' },
  goss: { k: 'oai', key: 'GROQ_API_KEY', m: 'openai/gpt-oss-120b', u: 'https://api.groq.com/openai/v1/chat/completions' },      // 1.84 المخطِّط: gpt-oss (تفكير منخفض)
  zai: { k: 'oai', key: 'ZAI_API_KEY', m: 'glm-4.6v-flash', u: 'https://api.z.ai/api/paas/v4/chat/completions' },
  nv: { k: 'oai', key: 'NVIDIA_API_KEY', m: 'nvidia/nemotron-3-ultra-550b-a55b', u: 'https://integrate.api.nvidia.com/v1/chat/completions', txt: 1 },      // 1.47 NVIDIA (واجهة تجريبية مجانية): نص فقط وبنفس قيود OpenRouter؛ قاس ~3 ث وعربي سليم
  or: { k: 'oai', key: 'OPENROUTER_API_KEY', m: 'nvidia/nemotron-3-ultra-550b-a55b:free', alt: ['google/gemma-4-31b-it:free', 'google/gemma-4-26b-a4b-it:free'], u: 'https://openrouter.ai/api/v1/chat/completions', txt: 1 },      // 1.46 OpenRouter المجاني: آخر احتياط للنص فقط (مزوّدوه المجانيون قد يدرّبون على المدخلات: لا صور ولا بيانات صحية)
  gq20: { k: 'oai', key: 'GROQ_API_KEY', m: 'openai/gpt-oss-20b', u: 'https://api.groq.com/openai/v1/chat/completions' },        // 1.48 طبقات Groq: حد يومي مستقل لكل نموذج
  gql3: { k: 'oai', key: 'GROQ_API_KEY', m: 'llama-3.3-70b-versatile', u: 'https://api.groq.com/openai/v1/chat/completions' },
  cfl3: { k: 'cf', m: '@cf/meta/llama-3.3-70b-instruct-fp8-fast' },                       // 1.48 طبقات Workers AI داخل الحساب
  cfq3: { k: 'cf', m: '@cf/qwen/qwen3-30b-a3b-fp8' },
  cf: { k: 'cf', m: '@cf/meta/llama-4-scout-17b-16e-instruct' }                           // Workers AI داخل الحساب بلا مفتاح: آخر احتياط
};
// الترتيب لكل نوع من قياس الدقة على 22 حالة عربية (2026-11-27): Gemini أولاً دائماً (الأدق)، ثم الأفضل في كل نوع؛ Groq ثانياً (قارب Gemini)، ثم Cloudflare (Llama 4) ممتاز في الملصقات وصور الوجبات
// ويفشل في المكملات والأعشاب فلا يُستعمل فيها؛ وGemini Flash بطيء (~28 ث) فلا يُستعمل. يُغيَّر بلا كود: AI_ORDER_TEXT / _PHOTO / _LABEL / _STORE / _SUPP / _HERB
const AI_ORD = { text: ['gl', 'groq', 'cf', 'zai', 'nv', 'or'], photo: ['gl', 'groq', 'cf', 'zai'], dine: ['gl', 'groq', 'cf', 'zai'], fridge: ['gl', 'groq', 'cf', 'zai'], mealqa: ['gl', 'groq', 'zai', 'cf', 'nv', 'or'], label: ['gl', 'groq', 'cf', 'zai'], store: ['gl', 'groq', 'cf', 'zai'], supp: ['gl', 'groq', 'zai', 'nv', 'or'], herb: ['gl', 'groq', 'zai', 'nv', 'or'], meal: ['gl', 'groq', 'zai', 'cf', 'nv', 'or'], recipe: ['gl', 'groq', 'zai', 'cf', 'nv', 'or'], social: ['gl', 'groq', 'goss', 'gql3', 'zai', 'cf', 'nv', 'or'], plan: ['goss', 'gl', 'groq'], tplan: ['gl', 'groq', 'zai'], lab: ['goss', 'groq', 'gq20', 'gql3', 'cf', 'cfl3', 'cfq3'], labv: ['groq', 'cf'], meds: ['gl', 'groq', 'zai', 'cf'], inbody: ['goss', 'groq', 'gq20', 'gql3', 'cf', 'cfl3', 'cfq3'], bodytx: ['goss', 'groq', 'gq20', 'gql3', 'cf'] };      // 1.80: معيار 30 وصفاً حقيقياً (2026-11-28): Gemini 90% (1.4 ث)، Groq 97% (6.8 ث)، GLM 53% (15.6 ث)      // Groq (Qwen 3.8) قارب Gemini في كل الأنواع؛ Z.ai الأضعف والأكثر انشغالاً فآخراً
// 2.59 مصفوفة «اكتب موضوعك» (social، نص عربي قصير بلا صور ولا بيانات صحية): Gemini الأدق والأسرع ← Groq Qwen ← gpt-oss-120b ← Llama 3.3 70B (حدود Groq يومية مستقلة لكل نموذج فتزيد السعة) ← Z.ai ← Cloudflare ← NVIDIA ← OpenRouter — docs/ai_matrix_AR.md
['ncask', 'ncexp', 'ncq', 'ncdeb', 'ncboard', 'ncnotes', 'nclec', 'ncsumc', 'ncsum', 'nctrx'].forEach((m) => { AI_ORD[m] = AI_ORD.social; });      // 2.61 Nutrition Coffee: نص عربي من صفحة كتاب ⇐ نفس مصفوفة النص القصير
export { AI_PV, AI_ORD };
async function aiTick(db, p, day) { const k = 'ai.p.' + day + '.' + p, r = await one(db, 'SELECT v FROM kv WHERE k = ?', k); await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, String((r ? +r.v || 0 : 0) + 1)); }
export function aiJson(t) {                                          // رد نصي ← كائن: يحذف التفكير والأسوار، ويأخذ أول { إلى آخر }، ويصلح الفواصل الزائدة
  t = String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/```(?:json)?/g, '').trim(); const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b <= a) return null; t = t.slice(a, b + 1);
  try { return JSON.parse(t); } catch { try { return JSON.parse(t.replace(/,\s*([}\]])/g, '$1').replace(/[“”]/g, '"')); } catch { return null; } }
}
const AR = /[؀-ۿ]/;
export function aiGuard(mode, c) {                                   // حارس الجودة: '' = مقبول، وإلا سبب الرفض
  if (!c || !c.ok) return '';                                          // «ليس طعاماً / غير واضح» رد مشروع
  if (mode === 'meal') return c.meals.some((m) => m.pattern !== 'free' && !AR.test(m.understood + m.rotation.join('') + m.always.join(''))) ? 'lang' : '';      // 1.78: الفهم والأصناف بالعربية
  if (mode === 'recipe') return AR.test(c.title + c.ingredients.join('')) ? '' : 'lang';
  if (mode === 'ncsumc') return c.pts.length ? (AR.test(c.pts.map((x) => x.x).join('')) ? '' : 'lang') : 'empty';
  if (mode === 'ncsum') return c.axes.length || c.exec ? (AR.test(c.exec + c.axes.map((x) => x.body).join('')) ? '' : 'lang') : 'empty';
  if (mode === 'nctrx') return c.out.length ? '' : 'empty';
  if (mode.startsWith('nc')) { const v = mode === 'ncask' ? c.answer : mode === 'ncexp' ? c.explain : mode === 'ncq' ? c.qs.map((x) => x.q).join('') : mode === 'ncdeb' ? c.pro.concat(c.con).map((x) => x.p).join('') : mode === 'ncboard' ? c.nodes.map((x) => x.label).join('') : mode === 'nclec' ? c.summary.map((x) => x.pts.join('')).join('') + c.terms.map((x) => x.d).join('') + c.quiz.map((x) => x.q).join('') : c.summary.join('') + c.todo.join('');
    return !v ? 'empty' : AR.test(v) ? '' : 'lang'; }
  if (mode === 'social') { const v = Object.values(c.fields).join(''); return !v ? 'empty' : AR.test(v) ? '' : 'lang'; }
  if (mode === 'fname') return c.en && /[A-Za-z]{3}/.test(c.en) ? '' : 'lang';
  if (mode === 'meds') return '';
  if (mode === 'medinfo') return AR.test(c.how + c.take + c.class) ? '' : 'lang';
  if (mode === 'labref') return AR.test(c.ar) ? '' : 'lang';
  if (mode === 'lab') return c.items.length ? '' : 'empty';
  if (mode === 'inbody') return Object.keys(c.v).length >= 3 ? '' : 'empty';
  if (mode === 'bodytx') return !c.sum.pro && !Object.keys(c.seg).length ? 'empty' : AR.test(c.sum.pro + c.sum.cli + Object.values(c.seg).map((x) => x.pro + x.cli).join('')) ? '' : 'lang';
  if (mode === 'tplan') return !c.days.some((d) => d.picks.length) ? 'empty' : c.days.some((d) => d.picks.some((x) => x.why && !AR.test(x.why))) ? 'lang' : '';
  if (mode === 'plan') return !c.meals.length ? 'empty' : c.meals.some((m) => m.why && !AR.test(m.why)) ? 'lang' : '';      // 1.80: الوصفة بالعربية
  const en = (k, p, cb, f) => k > 60 && p + cb + f > 0 && Math.abs(k - (4 * p + 4 * cb + 9 * f)) / k > 0.3;
  if (mode === 'mealqa') return AR.test(c.answer) ? '' : 'lang';
  if (mode === 'fridge') return AR.test(c.have.join('') + c.meals.map((m) => m.how.join('')).join('')) ? '' : 'lang';
  if (mode === 'dine') return c.picks.some((x) => x.kcal > 60 && x.p + x.c + x.f > 0 && Math.abs(x.kcal - (4 * x.p + 4 * x.c + 9 * x.f)) / x.kcal > 0.35) ? 'energy' : AR.test(c.picks.map((x) => x.name + x.why).join('')) ? '' : 'lang';
  if (mode === 'text' || mode === 'photo') { const t = c.total; if (en(t.kcal, t.p, t.c, t.f)) return 'energy'; return AR.test(c.title + c.items.map((x) => x.name).join('')) ? '' : 'lang'; }
  if (mode === 'label') { const p = c.per, A = c.assessment; if (p.satFat != null && p.fat != null && p.satFat > p.fat + 0.5) return 'sat'; if (p.sugars != null && p.carbs != null && p.sugars > p.carbs + 0.5) return 'sugar'; if (p.kcal == null && p.protein == null && p.carbs == null && p.fat == null) return 'empty'; if (p.kcal != null && p.protein != null && p.carbs != null && p.fat != null && en(p.kcal, p.protein, p.carbs, p.fat)) return 'energy'; return AR.test(A.summary + A.positives.join('') + A.concerns.join('')) ? '' : 'lang'; }
  return AR.test(mode === 'store' ? c.food + c.howTo.join('') : mode === 'supp' ? c.summary + c.product + c.items.map((x) => x.note).join('') : c.summary + c.name) ? '' : 'lang';
}
async function aiCall(p, env, mode, ut, img, mime, note, ms) {
  const P = AI_PV[p], prompt = AI_BASE + '\n\n' + AI_P[mode], ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), ms);
  try {
    if (P.k === 'gem') {
      const parts = [{ text: prompt }]; if (ut) parts.push({ text: ut }); if (img) parts.push({ inline_data: { mime_type: mime, data: img } }); if (note) parts.push({ text: note });
      const sch = aiSchema(mode), mk = (th) => JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: Object.assign({ temperature: 0.2, responseMimeType: 'application/json', maxOutputTokens: 8192 }, sch ? { responseSchema: sch } : {}, th ? { thinkingConfig: { thinkingLevel: 'low' } } : {}) });
      const go = (m, th) => fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, body: mk(th) });
      const m = P.m || (AI.dead && !env.AI_MODEL ? AI.fallback : env.AI_MODEL || AI.model); let r = await go(m, !!P.m);      // Flash: تفكير قليل وإلا تجاوز المهلة
      if (P.m && r.status === 400) r = await go(m, 0);
      if (!P.m && r.status === 404 && AI.fallback && m !== AI.fallback) { AI.dead = 1; r = await go(AI.fallback); }      // 2.5 غير متاح للحسابات الجديدة
      if (!r.ok) return { st: r.status };
      const g = await r.json().catch(() => null), c0 = g && g.candidates && g.candidates[0];
      return { st: 200, o: aiJson(c0 && c0.content ? (c0.content.parts || []).filter((x) => !x.thought).map((x) => x.text || '').join('') : '') };
    }
    const content = [{ type: 'text', text: prompt + (ut ? '\n\n' + ut : '') + (note ? '\n' + note : '') + '\n\nأعد كائن JSON واحداً فقط بنفس المفاتيح والقيم المسموحة، بلا أي شرح خارجه.' }];
    if (img && P.txt) return { st: 400 };      // مزوّد نصي فقط: لا تُرسل إليه صورة أبداً
    if (img) content.push({ type: 'image_url', image_url: { url: 'data:' + mime + ';base64,' + img } });
    const messages = [{ role: 'user', content }];
    if (P.k === 'cf') {
      let res; try { res = await env.AI.run(P.m, { messages, max_tokens: 4096, temperature: 0.2 }); } catch (e) { return { st: /model|not found|5007|8007/i.test(String(e && e.message)) ? 404 : 0 }; }      // 1.48: نموذج غير متاح ← 404 فيُبرَّد
      const t = res && (res.response != null ? res.response : res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content); return { st: 200, o: t && typeof t === 'object' ? t : aiJson(t) };
    }
    const go = (rf) => fetch(P.u, { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env[P.key], 'user-agent': 'zenha-relay/' + VER },
      body: JSON.stringify(Object.assign({ model: P.m, messages, temperature: 0.2, max_tokens: 6000 }, P.alt ? { models: [P.m].concat(P.alt) } : {}, rf ? { response_format: { type: 'json_object' } } : {}, p === 'zai' ? { thinking: { type: 'disabled' } } : {}, p === 'goss' || p === 'gq20' ? { reasoning_effort: 'low' } : {})) });
    let r = await go(1); if (r.status === 400) r = await go(0);      // مزوّد لا يقبل وضع JSON: بدونه
    if (!r.ok) return { st: r.status };
    const g = await r.json().catch(() => null), m0 = g && g.choices && g.choices[0] && g.choices[0].message;
    return { st: 200, o: aiJson(m0 && m0.content) };
  } finally { clearTimeout(tm); }
}

// ---------- المسارات
// ================= 1.44 (2.05) مكتبة التمارين — المرحلة B: خدمة مصدر خارجي (wger) — docs/training_audit_A_AR.md
// - المحطة وحدها تكلّم المصدر؛ التطبيقان يقرآن من /v1/ex/* فقط. المصدر قابل للتبديل (EX_SRC) دون مساس بنظام الخطط.
// - تُحفظ النصوص والمعرفات وروابط الوسائط الأصلية فقط: لا تنزيل لصورة أو فيديو أو مصغّرة، ولا يمر ملف وسائط عبر المحطة.
// - المزامنة: صفحة واحدة (20 تمريناً، نحو 250 ك.ب، لحدود معالج Worker) في كل دورة Cron، دورة كاملة أسبوعياً، UPSERT آمن لإعادة التنفيذ، وما اختفى من المصدر يُعلَّم «gone» ولا يُحذف.
// - الأخطاء: مهلة 15 ث، إعادة محاولة تدريجية لـ 429/5xx/انقطاع مع احترام Retry-After، وتأجيل الدورة كلها إن طلب المصدر انتظاراً طويلاً، وكل خطأ في ex_sync_log.
export const EX = { page: 20, every: 7 * 86400, tries: 3, timeout: 15000, maxWait: 30000, logKeep: 300, cacheTtl: 3600, listMax: 60, perMin: 120 };
const exText = (h, n) => String(h || '').replace(/<li[^>]*>/gi, '\n• ').replace(/<\/(p|li|ol|ul|h\d)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[<>]/g, '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim().slice(0, n);
const exPlain = (x, n) => String(x || '').replace(/[<>]/g, '').trim().slice(0, n);      // نص خارجي: بلا < > (والعرض بـ esc دائماً)
const exUrl = (u, base) => { u = String(u || ''); return u.startsWith(base) && u.length < 400 && !/["'<>\s]/.test(u) ? u : ''; };
export const EX_SRC = {
  wger: {
    name: 'wger', site: 'https://wger.de', media: 'https://wger.de/media/',
    lic: { 1: ['CC-BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'], 2: ['CC-BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'], 3: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'], 4: ['CC-BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], 5: ['ODbL', 'https://opendatacommons.org/licenses/odbl/'] },   // /api/v2/license/ كما فُحص 2026-12-04
    page: (off, n) => 'https://wger.de/api/v2/exerciseinfo/?limit=' + n + '&offset=' + off + '&ordering=id',
    map(r) {                                                     // سجل exerciseinfo ← صف ex_lib (الحقول كما فُحصت فعلياً في 2026-12-04)
      const tr = (r.translations || []), en = tr.find((t) => t.language === 2), ar = tr.find((t) => t.language === 17), M = this.media; if (!r || !Number.isInteger(r.id) || !en || !en.name) return null;
      const mus = (a) => (a || []).map((m) => ({ id: +m.id, n: exPlain(m.name_en || m.name, 40), la: exPlain(m.name, 60), f: m.is_front ? 1 : 0 }));
      const lic = (id, au) => { const x = this.lic[+id] || ['', '']; return { l: x[0], u: x[1], a: exPlain(au, 120) }; };
      return {
        xid: r.id, uuid: String(r.uuid || '').slice(0, 40), name_en: exPlain(en.name, 120), name_ar: ar && ar.name ? exPlain(ar.name, 120) : '',
        cat: exPlain(r.category && r.category.name, 30), muscles: mus(r.muscles), muscles2: mus(r.muscles_secondary),
        equip: (r.equipment || []).map((e) => ({ id: +e.id, n: exPlain(e.name, 40) })), descr: exText(en.description, 4000),
        imgs: (r.images || []).map((i) => ({ u: exUrl(i.image, M), th: exUrl(i.thumbnails && i.thumbnails.small, M) || exUrl(i.image, M), main: i.is_main ? 1 : 0, lic: lic(i.license, i.license_author) })).filter((i) => i.u).slice(0, 6),
        vids: (r.videos || []).map((v) => ({ u: exUrl(v.video, M), main: v.is_main ? 1 : 0, dur: Math.round(+v.duration || 0), size: +v.size || 0, w: +v.width || 0, h: +v.height || 0, lic: lic(v.license, v.license_author) })).filter((v) => v.u).slice(0, 3),
        lic: lic(r.license && r.license.id, r.license_author || en.license_author), vgroup: String(r.variation_group || '').slice(0, 40), upd: String(r.last_update_global || r.last_update || '').slice(0, 40)
      };
    }
  }
};
SCHEMA.push(
  "CREATE TABLE IF NOT EXISTS ex_lib (src TEXT NOT NULL, xid INTEGER NOT NULL, uuid TEXT, name_en TEXT NOT NULL, name_ar TEXT, cat TEXT, muscles TEXT, muscles2 TEXT, equip TEXT, descr TEXT, imgs TEXT, vids TEXT, lic TEXT, vgroup TEXT, upd TEXT, nimg INTEGER DEFAULT 0, nvid INTEGER DEFAULT 0, synced INTEGER, pass INTEGER, st TEXT DEFAULT 'ok', PRIMARY KEY (src, xid))",
  'CREATE INDEX IF NOT EXISTS ex_lib_cat ON ex_lib (src, st, cat)',
  'CREATE TABLE IF NOT EXISTS ex_sync_log (id INTEGER PRIMARY KEY AUTOINCREMENT, src TEXT NOT NULL, at INTEGER NOT NULL, kind TEXT NOT NULL, ok INTEGER, n INTEGER, info TEXT)'
);
const exSleep = (ms) => new Promise((r) => setTimeout(r, ms));
export function exRetryAfter(h, t0) { if (!h) return 0; const s = +h; if (Number.isFinite(s)) return Math.max(0, s * 1000); const d = Date.parse(h); return Number.isFinite(d) ? Math.max(0, d - (t0 || Date.now())) : 0; }
// طلب واحد بمهلة وإعادة محاولة: يرجع { j } أو { e: 'رمز', wait: ms } (wait > 0 = المصدر طلب انتظاراً أطول من المسموح الآن)
export async function exFetch(url, o = {}) {
  const tries = o.tries || EX.tries, f = o.fetch || fetch, sleep = o.sleep || exSleep; let last = 'net';
  for (let i = 0; i < tries; i++) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), o.timeout || EX.timeout); let r;
    try { r = await f(url, { headers: { accept: 'application/json', 'user-agent': 'ZenhaExerciseSync/1.0' }, signal: ac.signal }); } catch (e) { last = ac.signal.aborted ? 'timeout' : 'net'; r = null; } finally { clearTimeout(to); }
    if (r && r.ok) { try { return { j: await r.json() }; } catch { return { e: 'json' }; } }
    if (r && r.status !== 429 && r.status < 500) return { e: 'http' + r.status };
    if (r) last = 'http' + r.status; const ra = r ? exRetryAfter(r.headers.get('retry-after')) : 0;
    if (ra > (o.maxWait || EX.maxWait)) return { e: last, wait: ra };
    if (i < tries - 1) await sleep(Math.max(ra, Math.min(8000, 500 * 2 ** i) + Math.floor(Math.random() * 250)));
  }
  return { e: last };
}
const exLog = (db, src, kind, ok, n, info) => run(db, 'INSERT INTO ex_sync_log (src, at, kind, ok, n, info) VALUES (?, ?, ?, ?, ?, ?)', src, now(), kind, ok ? 1 : 0, n || 0, String(info || '').slice(0, 300));
// خطوة مزامنة واحدة (تُستدعى من Cron): تجلب صفحة وتحفظها؛ تبدأ دورة جديدة كل EX.every؛ آمنة لإعادة التنفيذ
export async function exSyncStep(env, o = {}) { try { return await exSyncStep0(env, o); } catch (e) { try { await exLog(env.DB, o.src || 'wger', 'err', 0, 0, String(e && (e.stack || e.message) || e)); } catch { } return -2; } }      // خطأ غير متوقع يُسجَّل ولا يُبتلع
async function exSyncStep0(env, o = {}) {
  const db = env.DB; if (!db) return 0; await init(db); const key = o.src || 'wger', S = EX_SRC[key], k = 'ex.sync.' + key, t = now();
  const r0 = await one(db, 'SELECT v FROM kv WHERE k = ?', k); let st = r0 ? JSON.parse(r0.v) : { pass: 0, off: 0, done: 0, until: 0 };
  if (st.until && t < st.until) return 0;
  if ((st.dirty || 0) >= 10 || (st.done && st.dirty) || (st.dirty && !st.built)) { await exIndex(db, key); st.dirty = 0; st.built = 1; await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, JSON.stringify(st)); return 0; }      // بناء الفهرس في دورة مستقلة بلا جلب (حدود المعالج)                                    // المصدر طلب الانتظار (Retry-After) أو أخطاء متتالية
  if (st.done && t - st.done < EX.every && !o.force) return 0;              // الدورة الأسبوعية مكتملة
  if (!st.pass || st.done) st = { pass: Math.max(t, (st.pass || 0) + 1), off: 0, done: 0, until: 0, fails: 0, dirty: 0, built: st.built || 0 };      // رقم الدورة متزايد دائماً
  const res = await exFetch(S.page(st.off, o.page || EX.page), o);
  if (res.e) {
    st.fails = (st.fails || 0) + 1; st.until = t + Math.max(Math.ceil((res.wait || 0) / 1000), Math.min(6 * 3600, 900 * 2 ** (st.fails - 1)));
    await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, JSON.stringify(st)); await exLog(db, key, 'page', 0, 0, res.e + ' @' + st.off + (res.wait ? ' wait ' + Math.round(res.wait / 1000) + 's' : '')); return -1;
  }
  const rows = ((res.j && res.j.results) || []).map((x) => { try { return S.map(x); } catch { return null; } }).filter(Boolean);
  if (rows.length) await db.batch(rows.map((x) => db.prepare('INSERT INTO ex_lib (src, xid, uuid, name_en, name_ar, cat, muscles, muscles2, equip, descr, imgs, vids, lic, vgroup, upd, nimg, nvid, synced, pass, st) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, \'ok\') ON CONFLICT(src, xid) DO UPDATE SET uuid = excluded.uuid, name_en = excluded.name_en, name_ar = excluded.name_ar, cat = excluded.cat, muscles = excluded.muscles, muscles2 = excluded.muscles2, equip = excluded.equip, descr = excluded.descr, imgs = excluded.imgs, vids = excluded.vids, lic = excluded.lic, vgroup = excluded.vgroup, upd = excluded.upd, nimg = excluded.nimg, nvid = excluded.nvid, synced = excluded.synced, pass = excluded.pass, st = \'ok\'')
    .bind(key, x.xid, x.uuid, x.name_en, x.name_ar, x.cat, JSON.stringify(x.muscles), JSON.stringify(x.muscles2), JSON.stringify(x.equip), x.descr, JSON.stringify(x.imgs), JSON.stringify(x.vids), JSON.stringify(x.lic), x.vgroup, x.upd, x.imgs.length, x.vids.length, t, st.pass)));
  const got = ((res.j && res.j.results) || []).length; st.off += got; st.fails = 0; st.until = 0; if (rows.length) st.dirty = (st.dirty || 0) + 1;
  if (!res.j.next || !got) {                                                // نهاية الدورة: ما لم يظهر فيها يُعلَّم «gone» (لا حذف)
    const g = await run(db, "UPDATE ex_lib SET st = 'gone' WHERE src = ? AND pass < ? AND st = 'ok'", key, st.pass); st.done = t; st.total = +res.j.count || st.off;
    await exLog(db, key, 'pass', 1, st.off, 'gone ' + ((g && g.meta && g.meta.changes) || 0));
  }
  await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, JSON.stringify(st));
  await run(db, 'DELETE FROM ex_sync_log WHERE id <= (SELECT MAX(id) FROM ex_sync_log) - ?', EX.logKeep); return rows.length;
}
// تصنيفات زنها الداخلية (worker/relay/exzen.json، تُضمَّن عند البناء): ليست من wger، وv:0 = غير معتمد. تُدمج وقت القراءة فلا يلزم إعادة بناء الفهرس عند تحديثها.
let EXZEN = /*EXZEN*/{}/*END*/;
export const exSetZen = (z) => { EXZEN = z || {}; exIdxC.clear(); };
const exZen = (o) => { const z = o.src === 'wger' && EXZEN.x ? EXZEN.x[o.xid] : null; if (z) o.z = z; else delete o.z; o.ar = (z && z.ar) || o.arw || ''; return o; };
const exRow = (r, full) => {
  const imgs = JSON.parse(r.imgs || '[]'), vids = JSON.parse(r.vids || '[]'), mi = imgs.find((i) => i.main) || imgs[0];
  const o = { id: r.src + ':' + r.xid, src: r.src, xid: r.xid, n: r.name_en, arw: r.name_ar || '', cat: r.cat, mu: JSON.parse(r.muscles || '[]'), eq: JSON.parse(r.equip || '[]'), th: mi ? mi.th : '', nimg: r.nimg, nvid: r.nvid, lic: JSON.parse(r.lic || '{}'), st: r.st };
  if (full) Object.assign(o, { uuid: r.uuid, mu2: JSON.parse(r.muscles2 || '[]'), descr: r.descr || '', imgs, vids, vgroup: r.vgroup, upd: r.upd, synced: r.synced, site: (EX_SRC[r.src] || {}).site || '', page: r.src === 'wger' ? 'https://wger.de/exercise/' + r.xid + '/view-base' : '' });
  return exZen(o);
};
// فهرس مُعدّ مسبقاً (مراجعة ويليام): يُبنى في نهاية كل خطوة مزامنة حفظت شيئاً ويُحفظ صفاً واحداً في kv؛ list وmeta تقرآنه (قراءة D1 واحدة، ومحفوظ في ذاكرة المعالج دقيقة)
export async function exIndex(db, src) {
  const rows = await all(db, "SELECT src, xid, name_en, name_ar, cat, muscles, muscles2, equip, imgs, nimg, nvid, lic, st FROM ex_lib WHERE src = ? AND st = 'ok'", src), C = {}, M = {}, E = {}; let ni = 0, nv = 0;
  const items = rows.map((r) => { const x = exRow(r); x.mu2 = JSON.parse(r.muscles2 || '[]'); return x; });
  items.forEach((r) => { C[r.cat] = (C[r.cat] || 0) + 1; r.mu.concat(r.mu2).forEach((m) => { M[m.id] = M[m.id] || { id: m.id, n: m.n, f: m.f, k: 0 }; M[m.id].k++; }); r.eq.forEach((e) => { E[e.id] = E[e.id] || { id: e.id, n: e.n, k: 0 }; E[e.id].k++; }); if (r.nimg) ni++; if (r.nvid) nv++; });
  items.sort((a, b) => (b.nvid > 0) - (a.nvid > 0) || (b.nimg > 0) - (a.nimg > 0) || (a.n < b.n ? -1 : a.n > b.n ? 1 : 0));
  const v = { at: now(), items, meta: { count: items.length, withImg: ni, withVid: nv, cats: Object.keys(C).map((c) => ({ n: c, k: C[c] })), muscles: Object.values(M), equip: Object.values(E) } };
  await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'ex.idx.' + src, JSON.stringify(v)); exIdxC.delete(src); return v;
}
const exIdxC = new Map(), exRate = new Map();
async function exIdxGet(db, src) {
  const c = exIdxC.get(src); if (c && Date.now() - c.t < 60000) return c.v;
  const r = await one(db, 'SELECT v FROM kv WHERE k = ?', 'ex.idx.' + src), v = r ? JSON.parse(r.v) : { at: 0, items: [], meta: { count: 0, withImg: 0, withVid: 0, cats: [], muscles: [], equip: [] } }; v.items.forEach(exZen); exIdxC.set(src, { t: Date.now(), v }); return v;
}
function exRateOk(req) {                                          // حد لكل عنوان (لكل معالج، بلا كتابة في D1): 120 طلباً في الدقيقة
  const ip = req.headers.get('cf-connecting-ip') || 'x', m = Math.floor(Date.now() / 60000), k = ip + '.' + m, n = (exRate.get(k) || 0) + 1; exRate.set(k, n);
  if (exRate.size > 5000) for (const kk of exRate.keys()) { if (!kk.endsWith('.' + m)) exRate.delete(kk); } return n <= EX.perMin;
}
// قراءة فقط، بلا هوية (بيانات عامة). مفتاح الكاش من المعاملات المسموحة فقط وبترتيب ثابت.
export async function exApi(req, env, db, url) {
  const p = url.pathname, q = url.searchParams, src = q.get('src') || 'wger'; if (!EX_SRC[src]) return err(400, 'src', 'مصدر غير معروف');
  if (!exRateOk(req)) return err(429, 'rate', 'طلبات كثيرة، حاول بعد دقيقة');
  const int = (k, d, lo, hi) => { const v = Math.floor(+q.get(k)); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
  const S1 = (k, ok) => { const v = String(q.get(k) || ''); return ok.includes(v) ? v : ''; }, P = { g: S1('g', ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'core']), pl: S1('pl', ['home', 'gym', 'outdoor']), et: S1('et', ['noeq', 'bands', 'dumbbells', 'machines']), t: S1('t', ['strength', 'cardio', 'mobility', 'flex', 'balance', 'func']), l: S1('l', ['beg', 'int', 'adv']), pp: S1('pp', ['general', 'home', 'beginners']), v: S1('v', ['1']), har: S1('ar', ['1']), src, id: int('id', 0, 0, 1e9), q: String(q.get('q') || '').trim().slice(0, 60).toLowerCase(), cat: String(q.get('cat') || '').slice(0, 30), eq: int('eq', 0, 0, 1e6), mu: int('mu', 0, 0, 1e6), media: ['img', 'vid'].includes(q.get('media')) ? q.get('media') : '', limit: int('limit', 30, 1, EX.listMax), off: int('off', 0, 0, 5000) };
  const cache = p !== '/v1/ex/meta' && typeof caches !== 'undefined' && caches.default, ck = new Request(url.origin + p + '?' + Object.keys(P).sort().map((k) => k + '=' + encodeURIComponent(P[k])).join('&'), { method: 'GET' });
  if (cache) { const hit = await cache.match(ck); if (hit) return hit; }
  let out;
  if (p === '/v1/ex/get') {
    if (!P.id) return err(400, 'id', 'معرّف غير صالح');
    const r = await one(db, 'SELECT * FROM ex_lib WHERE src = ? AND xid = ?', src, P.id); if (!r) return err(404, 'noex', 'التمرين غير موجود في المكتبة');
    const ex = exRow(r, 1), I = await exIdxGet(db, src), by = {}; I.items.forEach((x) => { by[x.xid] = x; }); const sm = (id) => by[id] ? { id: by[id].id, xid: id, n: by[id].n, ar: by[id].ar, th: by[id].th, l: by[id].z && by[id].z.l } : null;
    if (ex.z) ex.alts = { ez: (ex.z.ez || []).map(sm).filter(Boolean), hd: (ex.z.hd || []).map(sm).filter(Boolean) };
    out = { ok: true, ex };
  } else if (p === '/v1/ex/list') {
    const I = await exIdxGet(db, src), has = (a, id) => a.some((m) => m.id === id);
    const zok = (x) => { const z = x.z; if (!(P.g || P.pl || P.et || P.t || P.l || P.pp || P.v || P.har)) return true; if (!z) return false; return (!P.g || z.g.includes(P.g)) && (!P.pl || z.p.includes(P.pl)) && (!P.et || z.e.includes(P.et)) && (!P.t || z.t.includes(P.t)) && (!P.l || z.l === P.l) && (!P.pp || z.pp.includes(P.pp)) && (!P.v || z.v === 1) && (!P.har || !!z.ar); };
    const L = I.items.filter((x) => (!P.q || x.n.toLowerCase().includes(P.q) || x.ar.includes(P.q)) && (!P.cat || x.cat === P.cat) && (!P.eq || has(x.eq, P.eq)) && (!P.mu || has(x.mu, P.mu) || has(x.mu2, P.mu)) && (P.media !== 'img' || x.nimg > 0) && (P.media !== 'vid' || x.nvid > 0) && zok(x));
    out = { ok: true, total: L.length, off: P.off, limit: P.limit, at: I.at, items: L.slice(P.off, P.off + P.limit).map((x) => { const y = Object.assign({}, x); delete y.mu2; return y; }) };
  } else if (p === '/v1/ex/meta') {
    const I = await exIdxGet(db, src), s0 = await one(db, 'SELECT v FROM kv WHERE k = ?', 'ex.sync.' + src), st = s0 ? JSON.parse(s0.v) : null, le = await one(db, 'SELECT at, kind, info FROM ex_sync_log WHERE src = ? AND ok = 0 ORDER BY id DESC LIMIT 1', src);
    out = Object.assign({ ok: true, src, site: EX_SRC[src].site, at: I.at }, I.meta, { sync: st ? { pass: st.pass, done: st.done || 0, off: st.off, total: st.total || 0, until: st.until || 0 } : null, lastErr: le || null, note: 'بيانات وروابط من wger.de (تراخيص CC). لا تُخزَّن الوسائط في زنها.' });
  } else return err(404, 'nope', 'غير موجود');
  const res = new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': p !== '/v1/ex/meta' ? 'public, max-age=' + EX.cacheTtl : 'no-store', ...CORS } });
  if (cache) { try { await cache.put(ck, res.clone()); } catch { } } return res;
}

async function api(req, env, url, ctx) {
  const bg = (pr) => { pr = pr.catch(() => { }); if (ctx && ctx.waitUntil) ctx.waitUntil(pr); return pr; }, origin = 'https://' + url.host;
  const db = env.DB; if (!db) return err(500, 'nodb', 'لم تُربط قاعدة D1 باسم DB'); await init(db);
  const p = url.pathname, path = p + url.search, method = req.method;
  if (p === '/v1/media' && method === 'POST') return mediaUp(req, env, db, path);
  const body = method === 'POST' ? await req.text() : ''; if (body.length > LIM.body) return err(413, 'big', 'الطلب أكبر من المسموح');
  let J = {}; if (body) { try { J = JSON.parse(body); } catch { return err(400, 'json', 'صيغة غير صالحة'); } }
  if (p === '/v1/health') return json({ ok: true, ver: VER, reg: !!env.REG_KEY, lic: !!env.ADMIN_PUB });
  if (p.startsWith('/v1/ex/') && method === 'GET') return exApi(req, env, db, url);      // 1.44 مكتبة التمارين (قراءة فقط)
  if (p === '/v1/admin/stats' && method === 'GET') {      // 1.91 للوحة الإدارة فقط (وصلة داخلية + مفتاح سري ADMIN_STATS_KEY): أرقام مجمّعة، لا محتوى
    const k = req.headers.get('x-admin-key') || ''; if (!env.ADMIN_STATS_KEY || k.length !== env.ADMIN_STATS_KEY.length || k !== env.ADMIN_STATS_KEY) return err(401, 'key', 'غير مصرّح');
    return json(await adminStats(db));
  }
  if (p === '/v1/admin/aicap' && method === 'POST') {        // 2.41 المالك يضبط السقف اليومي من لوحة الإدارة (نفس الوصلة الداخلية والمفتاح)
    const k = req.headers.get('x-admin-key') || ''; if (!env.ADMIN_STATS_KEY || k.length !== env.ADMIN_STATS_KEY.length || k !== env.ADMIN_STATS_KEY) return err(401, 'key', 'غير مصرّح');
    const cap = parseInt(J.cap, 10), pri = parseInt(J.pri, 10); if (!(cap >= 0 && cap <= 1000000) || !(pri >= 10 && pri <= 100)) return err(400, 'cap', 'السقف من 0 لمليون، والأولوية من 10 لـ100٪');
    await run(db, "INSERT INTO kv (k, v) VALUES ('aicfg', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", JSON.stringify({ cap, pri })); AIG.v = null; return json({ ok: true, cap, pri });
  }
  if (p === '/v1/st' && method === 'GET') {                         // 1.12 حزمة الملصقات (عامة، تُخزَّن في المتصفح)
    const n = await one(db, "SELECT v FROM kv WHERE k = 'st.n'"); if (!n) return json({ ok: true, st: {} });
    const [cnt, ver] = String(n.v).split('|'), rows = await all(db, "SELECT k, v FROM kv WHERE k LIKE 'st.%' AND k != 'st.n'"), parts = [];
    rows.forEach((r) => { parts[+r.k.slice(3)] = r.v; }); if (parts.length !== +cnt) return json({ ok: true, st: {} });
    if (req.headers.get('if-none-match') === '"' + ver + '"') return new Response(null, { status: 304, headers: { etag: '"' + ver + '"', ...CORS } });
    return new Response('{"ok":true,"st":' + parts.join('') + '}', { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600', etag: '"' + ver + '"', ...CORS } });
  }
  if (p === '/v1/register' && method === 'POST') {
    if (!validJwk(J.sigPub) || !validJwk(J.encPub)) return err(400, 'keys', 'مفاتيح غير صالحة');
    if (env.REG_KEY && J.regKey !== env.REG_KEY && !(await licOk(J.lic, env))) return err(403, 'regkey', 'مفتاح التسجيل غير صحيح أو رخصة التفعيل غير صالحة');
    const a = await authed(req, db, path, body, J.sigPub); if (a.e) return a.e;
    const c = await one(db, 'SELECT id FROM clients WHERE id = ?', a.id); if (c) return err(409, 'role', 'هذا المفتاح لعميل');
    await run(db, 'INSERT INTO dietitians (id, sig, enc, name, created) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name', a.id, JSON.stringify(pubOnly(J.sigPub)), JSON.stringify(pubOnly(J.encPub)), String(J.name || '').slice(0, LIM.label), now());
    return json({ ok: true, id: a.id });
  }
  const mInv = /^\/v1\/invites\/([A-Za-z0-9_-]{32})$/.exec(p);
  if (mInv && method === 'GET') {                                     // معلومات الدعوة للعميل (بلا توقيع: يعرف الرمز فقط)
    const iv = await one(db, 'SELECT i.did, i.label, i.exp, i.used, i.cat, d.enc, d.name FROM invites i JOIN dietitians d ON d.id = i.did WHERE i.h = ?', mInv[1]);
    if (!iv) return err(404, 'invite', 'الدعوة غير موجودة');
    if (iv.used) return err(410, 'used', 'استُعملت هذه الدعوة من قبل'); if (iv.exp && iv.exp < now()) return err(410, 'expired', 'انتهت صلاحية الدعوة');
    return json({ ok: true, did: iv.did, dname: iv.name, label: iv.label, exp: iv.exp, encPub: JSON.parse(iv.enc), cat: iv.cat ? JSON.parse(iv.cat) : null });
  }
  const mCr = /^\/v1\/creds\/([A-Za-z0-9_-]{43})$/.exec(p);
  if (mCr && method === 'GET') {                                      // الدخول باسم مستخدم: يُعاد غلاف الدعوة المشفّر بكلمة السر (لا فرق ظاهراً بين اسم موجود وغير موجود)
    const uh = mCr[1], t = now(), tr = await one(db, 'SELECT n, t FROM credtry WHERE uh = ?', uh);
    if (!tr || tr.t < t - 3600) await run(db, 'INSERT INTO credtry (uh, n, t) VALUES (?, 1, ?) ON CONFLICT(uh) DO UPDATE SET n = 1, t = excluded.t', uh, t);
    else { if (tr.n >= 15) return err(429, 'tries', 'محاولات كثيرة لهذا الاسم؛ حاول بعد ساعة'); await run(db, 'UPDATE credtry SET n = n + 1 WHERE uh = ?', uh); }
    const c = await one(db, 'SELECT salt, iter, blob, exp FROM creds WHERE uh = ?', uh);
    if (c && (!c.exp || c.exp > t)) return json({ ok: true, salt: c.salt, iter: c.iter, blob: c.blob });
    let k = await one(db, "SELECT v FROM kv WHERE k = 'decoy'"); if (!k) { await run(db, "INSERT OR IGNORE INTO kv (k, v) VALUES ('decoy', ?)", b64u(crypto.getRandomValues(new Uint8Array(24)))); k = await one(db, "SELECT v FROM kv WHERE k = 'decoy'"); }
    const d1 = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('d1|' + uh + '|' + k.v))), d2 = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('d2|' + uh + '|' + k.v)));
    const fake = new Uint8Array(48); fake.set(d1, 0); fake.set(d2.slice(0, 16), 32);
    return json({ ok: true, salt: b64u(d1.slice(0, 16)), iter: 310000, blob: b64u(fake) });
  }
  if (p === '/v1/join' && method === 'POST') {
    if (!validJwk(J.sigPub) || !validJwk(J.encPub) || typeof J.token !== 'string') return err(400, 'keys', 'بيانات ناقصة');
    const a = await authed(req, db, path, body, J.sigPub); if (a.e) return a.e;
    const h = await tokenHash(J.token), iv = await one(db, 'SELECT did, label, exp, used FROM invites WHERE h = ?', h);
    if (!iv) return err(404, 'invite', 'الدعوة غير موجودة'); if (iv.used) return err(410, 'used', 'استُعملت هذه الدعوة من قبل'); if (iv.exp && iv.exp < now()) return err(410, 'expired', 'انتهت صلاحية الدعوة');
    if (await one(db, 'SELECT id FROM dietitians WHERE id = ?', a.id) || await one(db, 'SELECT id FROM clients WHERE id = ?', a.id)) return err(409, 'exists', 'هذا الجهاز منضم من قبل');
    const t = now(), d = await one(db, 'SELECT enc FROM dietitians WHERE id = ?', iv.did);
    await db.batch([
      db.prepare('UPDATE invites SET used = 1, cat = NULL WHERE h = ?').bind(h),
      db.prepare('DELETE FROM creds WHERE h = ?').bind(h),
      db.prepare('INSERT INTO clients (id, did, sig, enc, label, created) VALUES (?, ?, ?, ?, ?, ?)').bind(a.id, iv.did, JSON.stringify(pubOnly(J.sigPub)), JSON.stringify(pubOnly(J.encPub)), iv.label || '', t),
      db.prepare('INSERT INTO msgs (rcpt, sender, kind, body, ts) VALUES (?, ?, ?, ?, ?)').bind(iv.did, a.id, 'join', JSON.stringify({ cid: a.id, sigPub: pubOnly(J.sigPub), encPub: pubOnly(J.encPub), label: iv.label || '', inv: h }), t)
    ]);
    bg(pushTo(db, iv.did, origin)); return json({ ok: true, cid: a.id, did: iv.did, dEncPub: JSON.parse(d.enc) });
  }
  const mX = /^\/v1\/xfer\/([A-Za-z0-9_-]{16})$/.exec(p);
  if (mX && method === 'GET') {                                     // نقل الحساب: الجهاز الجديد يأخذ الحزمة المشفّرة مرة واحدة (المفتاح عنده في الرمز لا هنا)
    const x = await one(db, 'SELECT blob, exp, claimed FROM xfer WHERE id = ?', mX[1]);
    if (!x || x.exp < now()) return err(404, 'xfer', 'رمز النقل غير صحيح أو انتهت صلاحيته'); if (x.claimed) return err(410, 'used', 'استُعمل رمز النقل من قبل');
    await run(db, "UPDATE xfer SET claimed = 1, blob = '' WHERE id = ?", mX[1]); return json({ ok: true, blob: JSON.parse(x.blob) });
  }
  // ---------- خزنة النسخ الاحتياطي: نسخ «حصة» مشفّرة بالكامل على جهاز الأخصائي (المفتاح من كلمة سر النسخ ولا يصل المحطة)
  // vid ومفتاح الوصول auth مشتقان من كلمة السر أيضاً؛ المحطة تحفظ بصمة auth فقط. القراءة تحتاج auth، والكتابة تحتاج auth + أخصائياً مسجّلاً.
  const vauth = async (J) => { const vid = String(J.vid || ''), a = String(J.auth || ''); if (!/^[A-Za-z0-9_-]{22}$/.test(vid) || !/^[A-Za-z0-9_-]{22,64}$/.test(a)) return { e: err(400, 'vault', 'بيانات الخزنة ناقصة') }; const v = await one(db, 'SELECT vid, ah, head FROM vaults WHERE vid = ?', vid); if (v && v.ah !== hex(await sha256('vault.' + a))) return { e: err(403, 'vauth', 'كلمة سر النسخ غير صحيحة') }; return { vid, v, ah: hex(await sha256('vault.' + a)) }; };
  if (p === '/v1/vault/head' && method === 'POST') {
    const x = await vauth(J); if (x.e) return x.e; if (!x.v) return err(404, 'novault', 'لا توجد نسخة بهذه البيانات');
    return json({ ok: true, head: x.v.head, vers: await all(db, 'SELECT ver, n, size, dev, at FROM vault_vers WHERE vid = ? ORDER BY ver DESC', x.vid) });
  }
  if (p === '/v1/vault/get' && method === 'POST') {
    const x = await vauth(J); if (x.e) return x.e; if (!x.v) return err(404, 'novault', 'لا توجد نسخة بهذه البيانات');
    const vr = await one(db, 'SELECT up, n FROM vault_vers WHERE vid = ? AND ver = ?', x.vid, +J.ver || 0); if (!vr) return err(404, 'nover', 'النسخة غير موجودة');
    const c = await one(db, 'SELECT data FROM vault_chunks WHERE vid = ? AND up = ? AND idx = ?', x.vid, vr.up, +J.idx || 0); if (!c) return err(404, 'nochunk', 'جزء مفقود');
    let data = c.data; if (data.startsWith(VR)) { const o = env.MEDIA ? await env.MEDIA.get(vKey(x.vid, vr.up, +J.idx || 0)) : null; if (!o) return err(404, 'nochunk', 'جزء مفقود'); data = await o.text(); }
    return json({ ok: true, n: vr.n, data });
  }
  if (p === '/v1/push/last' && method === 'GET') {               // عامل الخدمة يسأل: هل آخر إشعار لهذا الجهاز تذكير أم جديد من الأخصائي؟ (يعرف عنوان اشتراكه فقط)
    const r = await one(db, 'SELECT kind, last FROM push_subs WHERE ep = ?', String(url.searchParams.get('ep') || '')); return json({ ok: true, kind: r ? r.kind || 'msg' : 'msg', at: r ? r.last : 0 });
  }
  if (p === '/v1/cbk/get' && method === 'POST') {                  // 2.44 الجوال الجديد: يحتاج رمز الاسترجاع (المحطة تعرف بصمته فقط) وأن يكون الأخصائي فتح الاسترجاع خلال 48 ساعة؛ مرة واحدة
    const cid = String(J.cid || ''), r = String(J.r || ''); if (!/^[A-Za-z0-9_-]{8,64}$/.test(cid) || !/^[A-Za-z0-9_-]{43}$/.test(r)) return err(400, 'cbk', 'رابط الاسترجاع غير صحيح');
    const m = await cbkMeta(db, cid), arm = await one(db, 'SELECT v FROM kv WHERE k = ?', 'cbka.' + cid);
    if (!m || m.rh !== b64u(await sha256('cbk.' + r))) return err(404, 'cbk', 'رابط الاسترجاع غير صحيح، اطلب رابطاً جديداً من أخصائيك');
    if (!arm || +arm.v < now()) return err(410, 'expired', 'انتهت صلاحية رابط الاسترجاع أو استُعمل. اطلب رابطاً جديداً من أخصائيك');
    let blob = null; if (m.st === 'r2') { const o = env.MEDIA ? await env.MEDIA.get('cb/' + cid + '/' + m.s) : null; blob = o ? await o.text() : null; } else { const x = await one(db, 'SELECT v FROM kv WHERE k = ?', 'cbd.' + cid + '.' + m.s); blob = x ? x.v : null; }
    if (!blob) return err(404, 'cbk', 'النسخة غير موجودة'); await run(db, 'DELETE FROM kv WHERE k = ?', 'cbka.' + cid);
    const b = JSON.parse(blob); return json({ ok: true, iv: b.iv, c: b.c, at: m.at });
  }
  if (p === '/v1/push/key' && method === 'GET') return json({ ok: true, key: (await vapid(db)).pub });
  if (p === '/v1/ai/food' && method === 'POST') return aiFood(req, env, db, path, body, J);
  if (p === '/v1/ai/nctr' && method === 'POST') return aiTr(req, env, db, path, body, J);
  if (p === '/v1/ai/ncyt' && method === 'POST') return aiYt(req, env, db, path, body, J);      // 2.85 تفريغ يوتيوب العام من الرابط (Gemini)      // 2.72 تفريغ صوت الفيديو المؤقت
  if (p === '/v1/ai/recipe-img' && method === 'POST') return aiImg(req, env, db, path, body, J);      // 1.80 (ر5)
  if (p === '/v1/food/lookup' && method === 'POST') return foodLookup(req, env, db, path, body, J);
  if (p === '/v1/labs/ref' && method === 'POST') return labRef(req, env, db, path, body, J);      // 1.98 مدى مرجعي لقياس جديد
  if (p === '/v1/meds/info' && method === 'POST') return medInfo(req, env, db, path, body, J);      // 1.86 معلومات الدواء للأخصائي      // 1.82 استيراد مكوّن خارجي      // 1.28: يتحقق من التوقيع بنفسه (أو وضع المعاينة)
  // كل ما يلي يحتاج طرفاً مسجّلاً
  const a = await authed(req, db, path, body); if (a.e) return a.e; const me = a.who;
  if (p === '/v1/me/stats' && method === 'POST') {      // 1.91 تطبيق الأخصائي يبلّغ أعداداً فقط (عملاؤه والنشطون) مع بريد حسابه، فتعرضها لوحة الإدارة
    if (me.role !== 'd') return err(403, 'role', 'للأخصائي فقط'); const em = String(J.em || '').trim().toLowerCase().slice(0, 120), int = (v) => Math.max(0, Math.min(100000, parseInt(v, 10) || 0));
    await run(db, 'UPDATE dietitians SET em = ?, cnt = ?, act = ?, rep = ? WHERE id = ?', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? em : null, int(J.total), int(J.active), now(), me.id); return json({ ok: true });
  }
  if (p === '/v1/invites' && method === 'POST') {
    if (me.role !== 'd') return err(403, 'role', 'للأخصائي فقط');
    if (!/^[A-Za-z0-9_-]{32}$/.test(J.h || '')) return err(400, 'invite', 'رمز غير صالح');
    const cat = J.cat ? JSON.stringify(J.cat) : null; if (cat && cat.length > LIM.cat) return err(413, 'big', 'قائمة الوجبات كبيرة جداً');
    const n = await one(db, 'SELECT COUNT(*) AS n FROM invites WHERE did = ? AND used = 0 AND exp > ?', me.id, now()); if (n && n.n >= LIM.invitesActive) return err(429, 'many', 'دعوات فعّالة كثيرة؛ انتظر استعمالها أو انتهاءها');
    const exp = Math.min(now() + 60 * 86400, Math.max(now() + 3600, +J.exp || now() + 7 * 86400));
    await run(db, 'INSERT INTO invites (h, did, label, exp, used, cat, created) VALUES (?, ?, ?, ?, 0, ?, ?)', J.h, me.id, String(J.label || '').slice(0, LIM.label), exp, cat, now());
    return json({ ok: true, exp });
  }
  if (p === '/v1/invites/revoke' && method === 'POST') {           // الأخصائي يلغي دعوة لم تُستعمل
    if (me.role !== 'd') return err(403, 'role', 'للأخصائي فقط');
    await run(db, 'UPDATE invites SET used = 1, cat = NULL WHERE h = ? AND did = ?', String(J.h || ''), me.id); await run(db, 'DELETE FROM creds WHERE h = ? AND did = ?', String(J.h || ''), me.id); return json({ ok: true });
  }
  if (p === '/v1/creds' && method === 'POST') {                    // الأخصائي يسجّل غلاف دعوة بكلمة سر لاسم مستخدم (المحطة لا ترى كلمة السر ولا الرمز)
    if (me.role !== 'd') return err(403, 'role', 'للأخصائي فقط');
    const b64 = /^[A-Za-z0-9_-]+$/; if (!/^[A-Za-z0-9_-]{43}$/.test(J.uh || '') || !/^[A-Za-z0-9_-]{32}$/.test(J.h || '') || !b64.test(J.salt || '') || String(J.salt).length > 40 || !b64.test(J.blob || '') || String(J.blob).length > 400 || !(+J.iter >= 100000 && +J.iter <= 1000000)) return err(400, 'cred', 'بيانات غير صالحة');
    const iv = await one(db, 'SELECT exp, used FROM invites WHERE h = ? AND did = ?', J.h, me.id); if (!iv || iv.used) return err(404, 'invite', 'الدعوة غير موجودة أو استُعملت');
    const ex = await one(db, 'SELECT did FROM creds WHERE uh = ?', J.uh); if (ex && ex.did !== me.id) return err(409, 'taken', 'اسم المستخدم مستعمل، اختر غيره');
    const n = await one(db, 'SELECT COUNT(*) AS n FROM creds WHERE did = ?', me.id); if (!ex && n && n.n >= 300) return err(429, 'many', 'حسابات كثيرة بانتظار الدخول');
    await run(db, 'INSERT INTO creds (uh, did, h, salt, iter, blob, exp, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(uh) DO UPDATE SET h = excluded.h, salt = excluded.salt, iter = excluded.iter, blob = excluded.blob, exp = excluded.exp', J.uh, me.id, J.h, J.salt, Math.round(+J.iter), J.blob, iv.exp || 0, now());
    await run(db, 'DELETE FROM credtry WHERE uh = ?', J.uh); return json({ ok: true });
  }
  if (p === '/v1/creds/revoke' && method === 'POST') { if (me.role !== 'd') return err(403, 'role', 'للأخصائي فقط'); await run(db, 'DELETE FROM creds WHERE uh = ? AND did = ?', String(J.uh || ''), me.id); return json({ ok: true }); }
  if (p === '/v1/cbk/arm' && method === 'POST') {                  // 2.44 الأخصائي يفتح استرجاع عميله 48 ساعة (عميله هو فقط)
    if (me.role !== 'd') return err(403, 'role', 'للأخصائي فقط'); const cid = String(J.cid || ''), c = await one(db, 'SELECT did FROM clients WHERE id = ?', cid); if (!c || c.did !== me.id) return err(404, 'client', 'غير موجود');
    const m = await cbkMeta(db, cid); if (!m) return err(404, 'nocbk', 'لسه مفيش نسخة احتياطية للعميل ده. هتتعمل لوحدها أول ما يفتح «زنها» بالتحديث الجديد');
    const exp = now() + 48 * 3600; await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'cbka.' + cid, String(exp)); return json({ ok: true, exp, at: m.at });
  }
  if (p === '/v1/cbk/put' && method === 'POST') {                  // 2.43 نسخة العميل: نص مشفّر بمفتاح على جواله (يصل أخصائيه فقط طرفاً لطرف)؛ المحطة تحفظ آخر نسختين وبصمة رمز الاسترجاع
    if (me.role !== 'c') return err(403, 'role', 'للعميل فقط'); const c = String(J.c || ''), iv = String(J.iv || ''), rh = String(J.rh || '');
    if (!/^[A-Za-z0-9_-]{16}$/.test(iv) || !/^[A-Za-z0-9_-]{43}$/.test(rh) || !c || !/^[A-Za-z0-9_-]+$/.test(c)) return err(400, 'cbk', 'نسخة غير صالحة'); if (c.length > LIM.cbk) return err(413, 'big', 'النسخة أكبر من المسموح');
    const m = await cbkMeta(db, me.id); if (m && now() - m.at < LIM.cbkGap) return err(429, 'rate', 'في نسخة حديثة');
    const slot = m && m.s === 'a' ? 'b' : 'a', blob = JSON.stringify({ iv, c }), at = now();
    if (env.MEDIA) await env.MEDIA.put('cb/' + me.id + '/' + slot, blob); else await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'cbd.' + me.id + '.' + slot, blob);
    await run(db, 'INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', 'cbk.' + me.id, JSON.stringify({ s: slot, at, rh, z: c.length, st: env.MEDIA ? 'r2' : 'd1' }));
    return json({ ok: true, at });
  }
  if (p === '/v1/vault/put' && method === 'POST') {                // رفع جزء من نسخة؛ عند اكتمال الأجزاء تصبح النسخة التالية وتُحذف الأقدم من 7
    if (me.role !== 'd') return err(403, 'role', 'للأخصائي فقط'); const x = await vauth(J); if (x.e) return x.e;
    const up = String(J.up || ''), idx = +J.idx, n = +J.n, data = String(J.data || '');
    if (!/^[A-Za-z0-9_-]{16}$/.test(up) || !(n >= 1 && n <= LIM.chunks) || !(idx >= 0 && idx < n) || !data) return err(400, 'vault', 'جزء غير صالح'); if (data.length > LIM.chunk) return err(413, 'big', 'الجزء أكبر من المسموح');
    if (!x.v) await run(db, 'INSERT OR IGNORE INTO vaults (vid, ah, head, owner, created) VALUES (?, ?, 0, ?, ?)', x.vid, x.ah, me.id, now());
    const r2 = vR2(env), vk = vKey(x.vid, up, idx); if (r2) await env.MEDIA.put(vk, data); else if (env.MEDIA) await env.MEDIA.delete(vk).catch(() => { });
    await run(db, 'INSERT OR REPLACE INTO vault_chunks (vid, up, idx, data, ts) VALUES (?, ?, ?, ?, ?)', x.vid, up, idx, r2 ? VR + data.length : data, now());
    const cnt = await one(db, 'SELECT COUNT(*) AS c, SUM(' + VSZ + ') AS z FROM vault_chunks WHERE vid = ? AND up = ?', x.vid, up);
    if (cnt.c < n) return json({ ok: true, done: false });
    const v = await one(db, 'SELECT head FROM vaults WHERE vid = ?', x.vid), ver = (v ? v.head : 0) + 1;
    await db.batch([db.prepare('INSERT INTO vault_vers (vid, ver, up, n, size, dev, at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(x.vid, ver, up, n, cnt.z, String(J.dev || '').slice(0, 60), now()), db.prepare('UPDATE vaults SET head = ? WHERE vid = ?').bind(ver, x.vid)]);
    const old = await all(db, 'SELECT up FROM vault_vers WHERE vid = ? AND ver <= ?', x.vid, ver - LIM.keep);
    for (const o of old) await vDrop(env, await all(db, "SELECT vid, up, idx FROM vault_chunks WHERE vid = ? AND up = ? AND substr(data, 1, 4) = '@r2:'", x.vid, o.up));
    for (const o of old) await db.batch([db.prepare('DELETE FROM vault_chunks WHERE vid = ? AND up = ?').bind(x.vid, o.up), db.prepare('DELETE FROM vault_vers WHERE vid = ? AND up = ?').bind(x.vid, o.up)]);
    await vDrop(env, await all(db, "SELECT vid, up, idx FROM vault_chunks WHERE vid = ? AND ts < ? AND up NOT IN (SELECT up FROM vault_vers WHERE vid = ?) AND substr(data, 1, 4) = '@r2:'", x.vid, now() - 86400, x.vid));
    await run(db, 'DELETE FROM vault_chunks WHERE vid = ? AND ts < ? AND up NOT IN (SELECT up FROM vault_vers WHERE vid = ?)', x.vid, now() - 86400, x.vid);   // رفع لم يكتمل منذ يوم
    return json({ ok: true, done: true, ver });
  }
  if (p === '/v1/xfer' && method === 'POST') {                     // العميل يرفع حسابه مشفّراً بمفتاح عشوائي لينقله إلى تطبيق مثبَّت أو جوال جديد (15 دقيقة، مرة واحدة)
    if (me.role !== 'c') return err(403, 'role', 'للعميل فقط'); const id = String(J.id || ''), blob = JSON.stringify(J.blob || null);
    if (!/^[A-Za-z0-9_-]{16}$/.test(id) || !J.blob) return err(400, 'xfer', 'بيانات ناقصة'); if (blob.length > LIM.xfer) return err(413, 'big', 'الحساب أكبر من المسموح للنقل');
    await run(db, 'DELETE FROM xfer WHERE exp < ? OR cid = ?', now(), me.id);
    await run(db, 'INSERT INTO xfer (id, cid, blob, exp, claimed) VALUES (?, ?, ?, ?, 0)', id, me.id, blob, now() + LIM.xferTtl); return json({ ok: true, exp: now() + LIM.xferTtl });
  }
  const mXs = /^\/v1\/xfer\/([A-Za-z0-9_-]{16})\/status$/.exec(p);
  if (mXs && method === 'GET') { const x = await one(db, 'SELECT claimed, exp FROM xfer WHERE id = ? AND cid = ?', mXs[1], me.id); return json({ ok: true, claimed: !!(x && x.claimed), expired: !x || x.exp < now() }); }
  if (p === '/v1/push/sub' && method === 'POST') {                // اشتراك جهاز في الإشعارات (عنوان الخدمة فقط؛ لا مفاتيح ولا محتوى)
    const ep = String(J.ep || ''); if (!PUSH_HOSTS.test(ep)) return err(400, 'push', 'خدمة إشعارات غير معروفة');
    await run(db, 'INSERT INTO push_subs (ep, id, created, last) VALUES (?, ?, ?, 0) ON CONFLICT(ep) DO UPDATE SET id = excluded.id', ep, me.id, now());
    const old = await all(db, 'SELECT ep FROM push_subs WHERE id = ? ORDER BY created DESC LIMIT -1 OFFSET ?', me.id, PUSH.perId); for (const o of old) await run(db, 'DELETE FROM push_subs WHERE ep = ?', o.ep);
    return json({ ok: true });
  }
  if (p === '/v1/remind' && method === 'POST') {                  // تذكيرات العميل (الماء والوجبات): دقائق اليوم بتوقيت UTC مقرّبة لربع ساعة؛ المحطة لا تعرف إلا الأوقات
    if (me.role !== 'c') return err(403, 'role', 'للعميل فقط');
    const mins = [...new Set((Array.isArray(J.mins) ? J.mins : []).map((x) => Math.round(+x)).filter((x) => x >= 0 && x < 1440 && x % 15 === 0))].sort((a, b) => a - b).slice(0, LIM.remind);
    const t0 = now(), ats = [...new Set((Array.isArray(J.ats) ? J.ats : []).map((x) => Math.round(+x)).filter((x) => x % 900 === 0 && x > t0 - 900 && x < t0 + 60 * 86400))].sort((a, b) => a - b).slice(0, LIM.remind);      // 2.26 أوقات مطلقة (ثوانٍ، ربع ساعة) للتذكيرات المؤرَّخة: الموعد والقياس — فلا يُصحّى الجوال يومياً بلا داعٍ
    if (mins.length || ats.length) await run(db, 'INSERT INTO remind (id, mins, ats, upd) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET mins = excluded.mins, ats = excluded.ats, upd = excluded.upd', me.id, JSON.stringify(mins), JSON.stringify(ats), now()); else await run(db, 'DELETE FROM remind WHERE id = ?', me.id);
    await run(db, "INSERT OR REPLACE INTO kv (k, v) VALUES ('origin', ?)", origin); return json({ ok: true, mins, ats });
  }
  if (p === '/v1/push/unsub' && method === 'POST') { await run(db, 'DELETE FROM push_subs WHERE ep = ? AND id = ?', String(J.ep || ''), me.id); return json({ ok: true }); }
  if (p === '/v1/send' && method === 'POST') {
    const to = String(J.to || ''), box = J.box; if (!box || typeof box !== 'object') return err(400, 'box', 'رسالة فارغة');
    const s = JSON.stringify(box); if (s.length > LIM.box) return err(413, 'big', 'الرسالة أكبر من المسموح');
    if (me.role === 'c' ? to !== me.did : !(await one(db, 'SELECT id FROM clients WHERE id = ? AND did = ?', to, me.id))) return err(403, 'pair', 'لا علاقة بين المرسل والمستلم');
    const n = await one(db, 'SELECT COUNT(*) AS n FROM msgs WHERE sender = ? AND ts > ?', me.id, now() - 3600); if (n && n.n >= LIM.perHour) return err(429, 'rate', 'رسائل كثيرة خلال ساعة');
    const r = await run(db, 'INSERT INTO msgs (rcpt, sender, kind, body, ts) VALUES (?, ?, ?, ?, ?)', to, me.id, 'e', s, now());
    if (J.push) bg(pushTo(db, to, origin));                         // المرسل يحدد ما يستحق إشعاراً (خطة، رسالة…) لا المتابعة الصامتة
    return json({ ok: true, id: r.meta && r.meta.last_row_id });
  }
  if (p === '/v1/inbox' && method === 'GET') {
    const after = Math.max(0, parseInt(url.searchParams.get('after') || '0', 10) || 0);
    const rows = await all(db, 'SELECT id, sender, kind, body, ts FROM msgs WHERE rcpt = ? AND id > ? ORDER BY id LIMIT ?', me.id, after, LIM.inbox);
    return json({ ok: true, msgs: rows.map((r) => ({ id: r.id, from: r.sender, kind: r.kind, body: JSON.parse(r.body), ts: r.ts })), more: rows.length === LIM.inbox });
  }
  if (p === '/v1/ack' && method === 'POST') { await run(db, 'DELETE FROM msgs WHERE rcpt = ? AND id <= ?', me.id, Math.max(0, +J.upTo || 0)); return json({ ok: true }); }
  if (p === '/v1/clients/remove' && method === 'POST') {          // الأخصائي يفصل عميلاً (أو العميل يحذف نفسه): تُحذف بياناته ورسائله من المحطة
    const cid = me.role === 'c' ? me.id : String(J.cid || ''), c = await one(db, 'SELECT did FROM clients WHERE id = ?', cid);
    if (!c || (me.role === 'd' && c.did !== me.id)) return err(404, 'client', 'غير موجود');
    await cbkDrop(env, db, cid);                                    // 2.43 ونسخته الاحتياطية
    await db.batch([db.prepare('DELETE FROM msgs WHERE rcpt = ? OR sender = ?').bind(cid, cid), db.prepare('DELETE FROM push_subs WHERE id = ?').bind(cid), db.prepare('DELETE FROM remind WHERE id = ?').bind(cid), db.prepare('DELETE FROM xfer WHERE cid = ?').bind(cid), db.prepare('UPDATE posts SET likes = MAX(0, likes - (SELECT COUNT(*) FROM post_likes WHERE pid = posts.id AND uid = ?)), comments = MAX(0, comments - (SELECT COUNT(*) FROM comments WHERE pid = posts.id AND uid = ?))').bind(cid, cid), db.prepare('DELETE FROM post_likes WHERE uid = ?').bind(cid), db.prepare('DELETE FROM comments WHERE uid = ?').bind(cid), db.prepare('DELETE FROM clients WHERE id = ?').bind(cid)]);
    return json({ ok: true });
  }
  // ---- مجموعات التحدي (0.91): المحطة تحفظ نصوصاً مشفّرة بمفتاح المجموعة فقط؛ الأعضاء يتبادلون المفتاح عبر الرسائل المشفّرة الثنائية. التحقق: بصمة السر ga تُخزَّن عند الإنشاء
  if (p === '/v1/g/new' && method === 'POST') {
    if (me.role !== 'd') return err(403, 'role', 'للأخصائي فقط'); const gid = String(J.gid || ''), ah = String(J.ah || '');
    if (!/^[A-Za-z0-9_-]{16,32}$/.test(gid) || !/^[A-Za-z0-9_-]{43}$/.test(ah)) return err(400, 'g', 'بيانات المجموعة غير صالحة');
    if (await one(db, 'SELECT gid FROM grps WHERE gid = ?', gid)) return err(409, 'dup', 'المجموعة موجودة');
    const n = await one(db, 'SELECT COUNT(*) AS n FROM grps WHERE did = ?', me.id); if (n && n.n >= LIM.groups) return err(429, 'many', 'عدد المجموعات كبير');
    await run(db, 'INSERT INTO grps (gid, did, ah, created) VALUES (?, ?, ?, ?)', gid, me.id, ah, now()); return json({ ok: true });
  }
  if (p === '/v1/vm/del' && method === 'POST') {                  // 1.09 حذف رسالة صوتية للجميع: المرسل فقط
    const k = String(J.k || ''); if (!/^[A-Za-z0-9_-]{24}$/.test(k)) return err(400, 'key', 'مفتاح غير صالح');
    for (let i = 0; i < LIM.vparts; i++) { const key = 'v.' + k + '.' + i, r = await one(db, 'SELECT store FROM media WHERE key = ? AND did = ?', key, me.id); if (!r) continue; if (r.store === 'r2' && env.MEDIA) await env.MEDIA.delete('vm/' + key).catch(() => { }); await run(db, 'DELETE FROM media WHERE key = ? AND did = ?', key, me.id); }
    return json({ ok: true });
  }
  if (p === '/v1/vm/put' || p === '/v1/vm/get') {                 // 1.08 الرسائل الصوتية: نص مشفّر (المفتاح داخل الرسالة طرفاً لطرف)، يُحذف بعد 7 أيام
    if (method !== 'POST') return err(405, 'method', 'POST فقط'); const k0 = String(J.k || ''), i = parseInt(J.i, 10);
    if (!(i >= 0 && i < LIM.vparts)) return err(400, 'part', 'جزء غير صالح');
    if (p === '/v1/vm/get') {
      if (!/^[A-Za-z0-9_-]{24}$/.test(k0)) return err(400, 'key', 'مفتاح غير صالح');
      const key = 'v.' + k0 + '.' + i, r = await one(db, 'SELECT type, store, data, created FROM media WHERE key = ?', key); if (!r || r.created < now() - vmTtl(r.type)) return err(404, 'gone', 'انتهت صلاحية الملف');
      if (r.store === 'r2') { const o = env.MEDIA ? await env.MEDIA.get('vm/' + key) : null; if (!o) return err(404, 'gone', 'انتهت صلاحية الملف'); return json({ ok: true, c: await o.text() }); }
      return json({ ok: true, c: r.data });
    }
    const c = String(J.c || ''); if (!c || !/^[A-Za-z0-9_-]+$/.test(c) || c.length > LIM.vchunk) return err(413, 'big', 'التسجيل أكبر من المسموح');
    let k = k0;
    let ty = +J.d === 2 && me.role === 'd' ? 'doc/keep' : J.d ? 'doc/enc' : 'audio/enc';   // 2.37 الفحص (d:1) 14 يوماً والصوت 7؛ 2.38 نسخة الأخصائي (d:2) دائمة حتى يحذفها
    if (i === 0) { const n = await one(db, "SELECT COUNT(*) AS n FROM media WHERE did = ? AND type IN ('audio/enc', 'doc/enc', 'doc/keep') AND created > ?", me.id, now() - 3600); if (n && n.n >= LIM.vperHour) return err(429, 'rate', 'رسائل صوتية كثيرة خلال ساعة');
      if (ty === 'doc/keep') { const q = await one(db, "SELECT COUNT(*) AS n FROM media WHERE did = ? AND type = 'doc/keep'", me.id); if (q && q.n >= LIM.keepParts) return err(429, 'full', 'وصلت لحد الفحوص المحفوظة؛ احذف القديم منها'); } k = b64u(crypto.getRandomValues(new Uint8Array(18))); }
    else { const f = await one(db, 'SELECT did, type FROM media WHERE key = ?', 'v.' + k + '.0'); if (!/^[A-Za-z0-9_-]{24}$/.test(k) || !f || f.did !== me.id) return err(403, 'key', 'لا صلاحية لهذا التسجيل'); ty = f.type === 'doc/enc' || f.type === 'doc/keep' ? f.type : 'audio/enc'; }
    const key = 'v.' + k + '.' + i; if (env.MEDIA) await env.MEDIA.put('vm/' + key, c);   // 2.37 في R2 (وD1 صف صغير بلا بيانات)، وبلا R2 كما كان
    await run(db, 'INSERT OR REPLACE INTO media (key, did, type, size, store, data, created) VALUES (?, ?, ?, ?, ?, ?, ?)', key, me.id, ty, Math.floor(c.length * 0.75), env.MEDIA ? 'r2' : 'd1', env.MEDIA ? null : c, now());
    return json({ ok: true, k });
  }
  if (p === '/v1/g/send' || p === '/v1/g/poll' || p === '/v1/g/media') {
    if (method !== 'POST') return err(405, 'method', 'POST فقط'); const g = await one(db, 'SELECT gid, did, ah FROM grps WHERE gid = ?', String(J.gid || ''));
    if (!g || b64u(await sha256('ga.' + String(J.ga || ''))) !== g.ah) return err(403, 'group', 'لا صلاحية لهذه المجموعة');
    if (p === '/v1/g/poll') {
      const after = Math.max(0, parseInt(J.after || '0', 10) || 0), rows = await all(db, 'SELECT id, sender, body, ts FROM gmsgs WHERE gid = ? AND id > ? ORDER BY id LIMIT ?', g.gid, after, LIM.gpoll);
      return json({ ok: true, msgs: rows.map((r) => ({ id: r.id, from: r.sender, body: JSON.parse(r.body), ts: r.ts })), more: rows.length === LIM.gpoll });
    }
    if (p === '/v1/g/send') {
      const box = J.box; if (!box || typeof box !== 'object') return err(400, 'box', 'رسالة فارغة'); const sb = JSON.stringify(box); if (sb.length > LIM.gbox) return err(413, 'big', 'الرسالة أكبر من المسموح');
      const n = await one(db, 'SELECT COUNT(*) AS n FROM gmsgs WHERE sender = ? AND ts > ?', me.id, now() - 3600); if (n && n.n >= LIM.gperHour) return err(429, 'rate', 'رسائل كثيرة خلال ساعة');
      const r = await run(db, 'INSERT INTO gmsgs (gid, sender, body, ts) VALUES (?, ?, ?, ?)', g.gid, me.id, sb, now()); return json({ ok: true, id: r.meta && r.meta.last_row_id });
    }
    const c = String(J.c || ''); if (!/^[A-Za-z0-9_-]+$/.test(c) || c.length > LIM.gimg) return err(413, 'big', 'الصورة أكبر من المسموح');
    const key = b64u(crypto.getRandomValues(new Uint8Array(18)));
    await run(db, 'INSERT INTO media (key, did, type, size, store, data, created) VALUES (?, ?, ?, ?, ?, ?, ?)', key, g.did, 'application/octet-stream', Math.floor(c.length * 0.75), 'd1', c, now()); return json({ ok: true, key });
  }
  const fr = await feedApi(p, method, J, me, db, env, url, bg, origin); if (fr) return fr;
  return err(404, 'route', 'مسار غير معروف');
}
// ---------- التثقيف (منشورات الأخصائي لمراجعيه، أو عامة لكل مراجعي «حصة» بعد موافقة الإدارة)
// محتوى تثقيفي عام فيُحفظ مقروءاً (بخلاف البيانات الصحية المشفّرة)، ويراه جمهوره فقط. الإدارة = أول أخصائي يطالب بالإشراف من نسخة المدير (أو MOD_ID).
// الوسائط: الصور في D1 (مضغوطة)، والفيديو في R2 إن رُبط باسم MEDIA.
const FEED = { img: 1200000, vid: 60000000, perDay: 60, cPerHour: 60, page: 20, title: 120, body: 5000, comment: 1000, push: 40 };
const MTYPES = { 'image/jpeg': 'i', 'image/png': 'i', 'image/webp': 'i', 'video/mp4': 'v', 'video/webm': 'v', 'video/quicktime': 'v' };
async function modId(db, env) { if (env.MOD_ID) return env.MOD_ID; const r = await one(db, "SELECT v FROM kv WHERE k = 'mod'"); return r ? r.v : ''; }
async function mediaUp(req, env, db, path) {
  const ct = String(req.headers.get('content-type') || '').split(';')[0].trim(), t = MTYPES[ct]; if (!t) return err(415, 'mtype', 'نوع الملف غير مدعوم (صور JPG/PNG/WebP أو فيديو MP4/WebM/MOV)');
  const buf = await req.arrayBuffer(), max = t === 'i' ? FEED.img : FEED.vid; if (buf.byteLength > max) return err(413, 'big', t === 'i' ? 'الصورة أكبر من 1.2 ميغابايت بعد الضغط' : 'الفيديو أكبر من 60 ميغابايت');
  const a = await authed(req, db, path, buf); if (a.e) return a.e; if (a.who.role !== 'd') return err(403, 'role', 'للأخصائي فقط');
  if (t === 'v' && !env.MEDIA) return err(501, 'nor2', 'رفع الفيديو يحتاج ربط R2 بالمحطة باسم MEDIA — أو استعمل رابط يوتيوب');
  const key = b64u(crypto.getRandomValues(new Uint8Array(18)));
  if (env.MEDIA) { await env.MEDIA.put('m/' + key, buf, { httpMetadata: { contentType: ct, cacheControl: 'public, max-age=31536000, immutable' } }); await run(db, 'INSERT INTO media (key, did, type, size, store, created) VALUES (?, ?, ?, ?, ?, ?)', key, a.id, ct, buf.byteLength, 'r2', now()); }
  else await run(db, 'INSERT INTO media (key, did, type, size, store, data, created) VALUES (?, ?, ?, ?, ?, ?, ?)', key, a.id, ct, buf.byteLength, 'd1', b64u(buf), now());
  return json({ ok: true, key, type: t, url: '/m/' + key });
}
async function mediaGet(req, env, key) {
  const db = env.DB; if (!db) return null; await init(db); const m = await one(db, 'SELECT type, store, data FROM media WHERE key = ?', key); if (!m) return new Response('Not found', { status: 404 });
  const h = { 'content-type': m.type, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'accept-ranges': 'bytes', 'access-control-allow-origin': '*' };
  if (m.store === 'd1') return new Response(unb64u(m.data), { headers: h });
  if (!env.MEDIA) return new Response('Not found', { status: 404 });
  const range = req.headers.get('range'), o = await env.MEDIA.get('m/' + key, range ? { range: req.headers } : undefined); if (!o) return new Response('Not found', { status: 404 });
  if (range && o.range) { const st = o.range.offset || 0, ln = o.range.length != null ? o.range.length : o.size - st; h['content-range'] = 'bytes ' + st + '-' + (st + ln - 1) + '/' + o.size; h['content-length'] = String(ln); return new Response(o.body, { status: 206, headers: h }); }
  return new Response(o.body, { headers: h });
}
async function feedApi(p, method, J, me, db, env, url, bg, origin) {
  const mod = await modId(db, env), isMod = me.role === 'd' && mod === me.id, myDid = me.role === 'd' ? me.id : me.did;
  const canSee = (x) => (x.status === 'live' && (x.scope === 'public' || x.did === myDid)) || (me.role === 'd' && x.did === me.id) || (isMod && x.scope === 'public');
  const post = async (id) => one(db, 'SELECT * FROM posts WHERE id = ?', +id || 0);
  const shape = async (rows) => { if (!rows.length) return []; const ids = rows.map((r) => r.id), liked = {}; (await all(db, 'SELECT pid FROM post_likes WHERE uid = ? AND pid IN (' + ids.map(() => '?').join(',') + ')', me.id, ...ids)).forEach((r) => { liked[r.pid] = 1; }); const names = {}; for (const r of rows) if (!names[r.did]) { const d = await one(db, 'SELECT name FROM dietitians WHERE id = ?', r.did); names[r.did] = d ? d.name : ''; }
    return rows.map((r) => ({ id: r.id, author: names[r.did], mine: r.did === myDid, own: me.role === 'd' && r.did === me.id, scope: r.scope, status: r.status, kind: r.kind, title: r.title, body: r.body, media: JSON.parse(r.media || '[]'), link: r.link, note: r.note, likes: r.likes, comments: r.comments, liked: !!liked[r.id], at: r.created })); };
  if (p === '/v1/me' && method === 'GET') return json({ ok: true, id: me.id, role: me.role, mod: isMod, modSet: !!mod, r2: !!env.MEDIA });
  if (p === '/v1/mod/claim' && method === 'POST') {                 // نسخة المدير تطالب بالإشراف مرة واحدة (أول من يطالب)
    if (me.role !== 'd') return err(403, 'role', 'للأخصائي فقط'); if (mod && mod !== me.id) return err(409, 'modset', 'للمحطة مشرف بالفعل');
    if (!mod) await run(db, "INSERT OR IGNORE INTO kv (k, v) VALUES ('mod', ?)", me.id); return json({ ok: true, mod: (await modId(db, env)) === me.id });
  }
  if (p === '/v1/feed' && method === 'GET') {
    const before = parseInt(url.searchParams.get('before') || '0', 10) || 2e9, lim = FEED.page;
    const rows = me.role === 'c' ? await all(db, "SELECT * FROM posts WHERE id < ? AND status = 'live' AND (scope = 'public' OR did = ?) ORDER BY id DESC LIMIT ?", before, myDid, lim)
      : await all(db, "SELECT * FROM posts WHERE id < ? AND (did = ? OR (scope = 'public' AND (status = 'live' OR ?))) ORDER BY id DESC LIMIT ?", before, me.id, isMod ? 1 : 0, lim);
    return json({ ok: true, posts: await shape(rows), more: rows.length === lim, mod: isMod, pending: isMod ? (await one(db, "SELECT COUNT(*) AS n FROM posts WHERE status = 'pending'")).n : undefined });
  }
  if (p === '/v1/posts' && method === 'POST') {
    if (me.role !== 'd') return err(403, 'role', 'للأخصائي فقط');
    const n = await one(db, 'SELECT COUNT(*) AS n FROM posts WHERE did = ? AND created > ?', me.id, now() - 86400); if (n.n >= FEED.perDay) return err(429, 'rate', 'منشورات كثيرة اليوم');
    const kind = ['text', 'tip', 'image', 'video', 'reel', 'link'].includes(J.kind) ? J.kind : 'text', scope = J.scope === 'public' ? 'public' : 'mine';
    const title = String(J.title || '').trim().slice(0, FEED.title), bodyT = String(J.body || '').trim().slice(0, FEED.body), link = /^https:\/\/(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)\/[^\s]{3,200}$/.test(J.link || '') ? J.link : '';
    const media = []; for (const m of (Array.isArray(J.media) ? J.media.slice(0, 6) : [])) { const r = await one(db, 'SELECT type FROM media WHERE key = ? AND did = ?', String(m.key || ''), me.id); if (r) media.push({ key: m.key, t: MTYPES[r.type], w: +m.w || 0, h: +m.h || 0 }); }
    if (!title && !bodyT && !media.length && !link) return err(400, 'empty', 'المنشور فارغ');
    const status = scope === 'public' && !isMod ? 'pending' : 'live';
    const r = await run(db, 'INSERT INTO posts (did, scope, status, kind, title, body, media, link, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', me.id, scope, status, kind, title, bodyT, JSON.stringify(media), link, now());
    if (status === 'live') bg((async () => { const cs = await all(db, 'SELECT DISTINCT s.id FROM push_subs s JOIN clients c ON c.id = s.id WHERE c.did = ? ORDER BY s.created DESC LIMIT ?', me.id, FEED.push); for (const c of cs) await pushTo(db, c.id, origin, 'feed'); })());
    return json({ ok: true, id: r.meta && r.meta.last_row_id, status });
  }
  const mP = /^\/v1\/posts\/(\d+)\/(like|comments|delete)$/.exec(p);
  if (mP) {
    const x = await post(mP[1]); if (!x || !canSee(x)) return err(404, 'post', 'المنشور غير موجود');
    if (mP[2] === 'like' && method === 'POST') {
      if (x.status !== 'live') return err(409, 'pending', 'المنشور بانتظار الموافقة');
      if (J.on) { const r = await run(db, 'INSERT OR IGNORE INTO post_likes (pid, uid) VALUES (?, ?)', x.id, me.id); if (r.meta && r.meta.changes) await run(db, 'UPDATE posts SET likes = likes + 1 WHERE id = ?', x.id); }
      else { const r = await run(db, 'DELETE FROM post_likes WHERE pid = ? AND uid = ?', x.id, me.id); if (r.meta && r.meta.changes) await run(db, 'UPDATE posts SET likes = MAX(0, likes - 1) WHERE id = ?', x.id); }
      return json({ ok: true, likes: (await post(x.id)).likes, liked: !!J.on });
    }
    if (mP[2] === 'comments' && method === 'GET') {
      const rows = await all(db, 'SELECT id, uid, name, dr, body, created FROM comments WHERE pid = ? ORDER BY id LIMIT 300', x.id);
      return json({ ok: true, comments: rows.map((c) => ({ id: c.id, name: c.name, dr: !!c.dr, body: c.body, at: c.created, mine: c.uid === me.id, del: c.uid === me.id || (me.role === 'd' && x.did === me.id) || isMod })) });
    }
    if (mP[2] === 'comments' && method === 'POST') {
      if (x.status !== 'live') return err(409, 'pending', 'المنشور بانتظار الموافقة'); const txt = String(J.body || '').trim().slice(0, FEED.comment); if (!txt) return err(400, 'empty', 'التعليق فارغ');
      const n = await one(db, 'SELECT COUNT(*) AS n FROM comments WHERE uid = ? AND created > ?', me.id, now() - 3600); if (n.n >= FEED.cPerHour) return err(429, 'rate', 'تعليقات كثيرة خلال ساعة');
      const name = me.role === 'd' ? (me.name || 'الأخصائي') : String(J.name || 'مراجع').trim().slice(0, 40) || 'مراجع';
      const r = await run(db, 'INSERT INTO comments (pid, uid, name, dr, body, created) VALUES (?, ?, ?, ?, ?, ?)', x.id, me.id, name, me.role === 'd' ? 1 : 0, txt, now()); await run(db, 'UPDATE posts SET comments = comments + 1 WHERE id = ?', x.id);
      return json({ ok: true, id: r.meta && r.meta.last_row_id });
    }
    if (mP[2] === 'delete' && method === 'POST') {
      if (!(me.role === 'd' && (x.did === me.id || isMod))) return err(403, 'own', 'ليس منشورك');
      const ms = JSON.parse(x.media || '[]'); for (const m of ms) { if (env.MEDIA) await env.MEDIA.delete('m/' + m.key).catch(() => { }); await run(db, 'DELETE FROM media WHERE key = ?', m.key); }
      await db.batch([db.prepare('DELETE FROM post_likes WHERE pid = ?').bind(x.id), db.prepare('DELETE FROM comments WHERE pid = ?').bind(x.id), db.prepare('DELETE FROM posts WHERE id = ?').bind(x.id)]); return json({ ok: true });
    }
  }
  const mC = /^\/v1\/comments\/(\d+)\/delete$/.exec(p);
  if (mC && method === 'POST') {
    const c = await one(db, 'SELECT id, pid, uid FROM comments WHERE id = ?', +mC[1]), x = c && await post(c.pid); if (!c || !x || !canSee(x)) return err(404, 'comment', 'غير موجود');
    if (!(c.uid === me.id || (me.role === 'd' && x.did === me.id) || isMod)) return err(403, 'own', 'لا تملك حذفه');
    await run(db, 'DELETE FROM comments WHERE id = ?', c.id); await run(db, 'UPDATE posts SET comments = MAX(0, comments - 1) WHERE id = ?', x.id); return json({ ok: true });
  }
  if (p === '/v1/mod/review' && method === 'POST') {
    if (!isMod) return err(403, 'mod', 'للإدارة فقط'); const x = await post(J.id); if (!x || x.status !== 'pending') return err(404, 'post', 'لا يوجد منشور بانتظار المراجعة');
    await run(db, 'UPDATE posts SET status = ?, note = ? WHERE id = ?', J.ok ? 'live' : 'rejected', String(J.note || '').slice(0, 300), x.id); return json({ ok: true, status: J.ok ? 'live' : 'rejected' });
  }
  return null;
}
function appPage(url) {
  const ic = /^\/(icon-192|icon-512|maskable-512|apple-180)(-rose|-pulse|-firoz)?\.png$/.exec(url.pathname);
  if (ic && ICONS[ic[1] + (ic[2] || '')]) return new Response(unb64u(ICONS[ic[1] + (ic[2] || '')]), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=604800' } });
  if (url.pathname === '/icon.png' && ICON_B64) return new Response(unb64u(ICON_B64), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
  if (url.pathname === '/manifest.webmanifest') {              // البيان يتبع ثيم العميل (?t=rose|pulse): أيقونة وألوان؛ المعرّف id ثابت فيبقى التطبيق نفسه
    const th = url.searchParams.get('t'), sf = th === 'rose' || th === 'pulse' || th === 'firoz' ? '-' + th : '', C = { '': ['#0E1440', '#0E1440'], '-rose': ['#FAF6F2', '#FAF6F2'], '-pulse': ['#0A0C0F', '#0A0C0F'], '-firoz': ['#031A1F', '#031A1F'] }[th === 'sun' ? 'sun' : sf] || ['#FFFFFF', '#FFFFFF'];
    return new Response(JSON.stringify({
      id: '/', name: 'زنها — عافيتك اليومية', short_name: 'زنها', description: 'خطتك من أخصائي التغذية، ومتابعة يومك، والمحادثة معه — مشفّرة على جوالك.', start_url: '/', scope: '/', display: 'standalone', orientation: 'portrait', dir: 'rtl', lang: 'ar',
      background_color: C[0], theme_color: C[1], categories: ['health', 'food', 'lifestyle'], prefer_related_applications: false,
      shortcuts: [['الوجبة القادمة', 'الوجبة', 'meal'], ['سجّل كوب ماء', 'ماء', 'water'], ['راسل الأخصائي', 'المحادثة', 'chat'], ['رسالة اليوم', 'رسالة اليوم', 'wheel']].map((x) => ({ name: x[0], short_name: x[1], url: '/?a=' + x[2], icons: [{ src: '/icon-192' + sf + '.png?v=z1', sizes: '192x192', type: 'image/png' }] })),      // 2.26 إصلاح: ?v=z1 كان في النوع بدل العنوان
      icons: ICONS['icon-192'] ? [{ src: '/icon-192' + sf + '.png?v=z1', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/icon-512' + sf + '.png?v=z1', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/maskable-512' + sf + '.png?v=z1', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] : ICON_B64 ? [{ src: '/icon.png', sizes: '256x256', type: 'image/png' }] : []
    }), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'no-cache' } });
  }
  // إذاعة القرآن الكريم (بث مباشر): الرابط الأصلي يحوّل إلى خادم برمز قصير العمر وعنوان http، فتُحوِّله المحطة إلى https بلا تخزين ولا تسجيل
  if (url.pathname === '/radio/quran') {
    return fetch('https://n08.radiojar.com/8s5u5tpdtwzuv', { redirect: 'manual' }).then((r) => { const l = r.headers.get('location') || ''; if (/^https?:\/\/[a-z0-9.-]+\.radiojar\.com\//i.test(l)) return new Response(null, { status: 302, headers: { location: l.replace(/^http:/i, 'https:'), 'cache-control': 'no-store' } }); throw 0; }).catch(() => new Response('unavailable', { status: 503, headers: { 'cache-control': 'no-store' } }));
  }
  if (url.pathname === '/' || url.pathname === '/index.html') return new Response(APP_HTML, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', 'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob: 'self' https://wger.de; media-src 'self' blob: https://wger.de https://everyayah.com https://www.hisnmuslim.com https://*.radiojar.com; frame-src https://www.youtube-nocookie.com; font-src data: 'self'; connect-src 'self' https://hessanu.ah6171317.workers.dev; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" } });
  if (url.pathname === '/q/v1/quran.txt' && QURAN_TXT) return new Response(QURAN_TXT, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
  if (url.pathname === '/q/v1/font.ttf' && QURAN_FONT) return new Response(Uint8Array.from(atob(QURAN_FONT), (c) => c.charCodeAt(0)), { headers: { 'content-type': 'font/ttf', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
  if (url.pathname === '/sw.js' && SW_JS) return new Response(SW_JS, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' } });
  if (url.pathname === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain' } });
  return null;
}
// ---------- التذكيرات المجدولة: مشغّل Cron كل ربع ساعة (*/15 * * * *) يرسل إشعاراً بلا محتوى لمن حان وقت تذكيره، وعامل الخدمة يعرض «وقت الماء/الوجبة»
export async function remindTick(env, at) {
  const db = env.DB; if (!db) return 0; await init(db);
  const T = at || Date.now(), m = Math.floor((T / 60000) % 1440 / 15) * 15, slot = Math.floor(T / 900000) * 900, o = await one(db, "SELECT v FROM kv WHERE k = 'origin'"), origin = o ? o.v : 'https://hissati.workers.dev';
  const rows = (await all(db, 'SELECT id, mins, ats FROM remind')).filter((r) => JSON.parse(r.mins || '[]').includes(m) || JSON.parse(r.ats || '[]').includes(slot));
  for (const r of rows) await pushTo(db, r.id, origin, 'rem'); return rows.length;
}
export default {
  async scheduled(event, env, ctx) { const p = Promise.all([remindTick(env, event && event.scheduledTime).catch(() => 0), gcGroups(env).catch(() => 0), aiGc(env).catch(() => 0), exSyncStep(env).catch(() => 0), vMove(env).catch(() => 0)]).then((r) => r[0]); if (ctx && ctx.waitUntil) ctx.waitUntil(p); return p; },
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      if (url.pathname.startsWith('/v1/')) return await api(req, env, url, ctx);
      const mm = /^\/m\/([A-Za-z0-9_-]{24})$/.exec(url.pathname); if (mm && req.method === 'GET') return (await mediaGet(req, env, mm[1])) || err(500, 'nodb', 'لم تُربط قاعدة D1 باسم DB');
      return appPage(url) || new Response('Not found', { status: 404 });
    } catch (e) { return err(500, 'server', 'خطأ في المحطة'); }
  }
};
// 2.36 خزنة النسخ في R2: الجزء في MEDIA بمفتاح v/<vid>/<up>/<idx>، وفي D1 علامة «@r2:<الطول>» فقط (نفس الجداول بلا تغيير مخطط).
// VAULT_STORE=d1 (متغير في المحطة) = رجوع: الكتابة الجديدة في D1، والـCron يعيد الأجزاء من R2 إلى D1. بلا MEDIA يبقى كل شيء في D1 كما كان.
const VR = '@r2:', VSZ = "CASE WHEN substr(data, 1, 4) = '@r2:' THEN CAST(substr(data, 5) AS INTEGER) ELSE LENGTH(data) END";
const vKey = (vid, up, idx) => 'v/' + vid + '/' + up + '/' + idx, vR2 = (env) => !!(env && env.MEDIA) && env.VAULT_STORE !== 'd1';
async function vDrop(env, rows) { if (!env.MEDIA || !rows.length) return; const ks = rows.map((r) => vKey(r.vid, r.up, r.idx)); for (let i = 0; i < ks.length; i += 500) await env.MEDIA.delete(ks.slice(i, i + 500)).catch(() => { }); }
export async function vMove(env, lim) {                             // نقل تدريجي (12 جزءاً لكل دورة): يكتب ثم يقرأ للتحقق، ولا يغيّر الصف إلا إن بقي كما قُرئ
  const db = env.DB; if (!db || !env.MEDIA) return 0; lim = lim || 12; let n = 0;
  const still = (r, mark) => one(db, 'SELECT substr(data, 1, 4) = ? AS m FROM vault_chunks WHERE vid = ? AND up = ? AND idx = ?', VR, r.vid, r.up, r.idx).then((x) => x ? !!x.m === mark : null);
  if (env.VAULT_STORE !== 'd1') {
    for (const r of await all(db, "SELECT vid, up, idx, data, ts FROM vault_chunks WHERE substr(data, 1, 4) <> '@r2:' LIMIT ?", lim)) {
      const k = vKey(r.vid, r.up, r.idx); await env.MEDIA.put(k, r.data); const o = await env.MEDIA.get(k); if (!o || (await o.text()) !== r.data) continue;
      const res = await db.prepare("UPDATE vault_chunks SET data = ? WHERE vid = ? AND up = ? AND idx = ? AND ts IS ? AND substr(data, 1, 4) <> '@r2:'").bind(VR + r.data.length, r.vid, r.up, r.idx, r.ts).run();
      if (res.meta && res.meta.changes) n++; else if ((await still(r, true)) !== true) await env.MEDIA.delete(k).catch(() => { });   // حُذف أو تغيّر في D1: لا نترك نسخة يتيمة
    }
  } else {
    for (const r of await all(db, "SELECT vid, up, idx, data FROM vault_chunks WHERE substr(data, 1, 4) = '@r2:' LIMIT ?", lim)) {
      const k = vKey(r.vid, r.up, r.idx), o = await env.MEDIA.get(k); if (!o) continue; const t = await o.text(); if (VR + t.length !== r.data) continue;
      const res = await db.prepare('UPDATE vault_chunks SET data = ? WHERE vid = ? AND up = ? AND idx = ? AND data = ?').bind(t, r.vid, r.up, r.idx, r.data).run();
      if (res.meta && res.meta.changes) { n++; await env.MEDIA.delete(k).catch(() => { }); }
    }
  }
  return n;
}
async function cbkMeta(db, id) { const r = await one(db, 'SELECT v FROM kv WHERE k = ?', 'cbk.' + id); try { return r ? JSON.parse(r.v) : null; } catch (e) { return null; } }
async function cbkDrop(env, db, id) { if (env.MEDIA) await env.MEDIA.delete(['cb/' + id + '/a', 'cb/' + id + '/b']).catch(() => { }); await run(db, 'DELETE FROM kv WHERE k IN (?, ?, ?, ?)', 'cbk.' + id, 'cbd.' + id + '.a', 'cbd.' + id + '.b', 'cbka.' + id); }
const vmTtl = (ty) => ty === 'doc/keep' ? Infinity : ty === 'doc/enc' ? LIM.dTtl : LIM.vTtl;
async function gcGroups(env) {                                    // مجموعات التحدي: الرسائل 30 يوماً والصور 7 أيام
  const db = env.DB; if (!db) return 0; await init(db); const t = now();
  await run(db, 'DELETE FROM gmsgs WHERE ts < ?', t - LIM.gTtl); await run(db, "DELETE FROM media WHERE type = 'application/octet-stream' AND created < ?", t - LIM.gimgTtl); const old = (ty, ttl) => all(db, "SELECT key, store FROM media WHERE type = ? AND created < ? LIMIT 500", ty, t - ttl);
  for (const [ty, ttl] of [['audio/enc', LIM.vTtl], ['doc/enc', LIM.dTtl]]) {      // 2.37 المنتهي يُحذف من R2 ثم من D1 (500 لكل دورة)
    const rs = await old(ty, ttl), r2k = rs.filter((r) => r.store === 'r2').map((r) => 'vm/' + r.key); if (env.MEDIA && r2k.length) await env.MEDIA.delete(r2k).catch(() => { });
    for (const r of rs) await run(db, 'DELETE FROM media WHERE key = ?', r.key);
  }
  return 1;
}
export const _test = { reset: () => { ready = null; vapidC = null; jwtC.clear(); AIG.v = null; }, aiCount: (db, k, lim) => aiCount(db, k, lim), aiLim: (m) => aiLim(m) };
