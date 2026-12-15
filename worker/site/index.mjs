// ================= خادم موقع الأخصائيين hessanu (0.96): الأصول الثابتة كما هي، ومسار واحد /api/lic
// الموقع خلف Cloudflare Access (تطبيق ثانٍ بنفس الفريق): Access يثبت أن البريد ملك صاحبه، ونحن نتحقق من الرمز (RS256، الجمهور SITE_AUD)،
// ثم نبحث عن البريد في قائمة الأخصائيين في قاعدة الإدارة (D1 zenha_admin مربوطة باسم ADB، للقراءة وتحديث «آخر دخول» فقط)
// ونعيد رخصته الموقّعة بمفتاح المدير. الخادم لا يوقّع شيئاً؛ «زنها Pro» يتحقق من الرخصة بالمفتاح العام.
// بلا Access (أو قبل ضبطه) يرد /api/lic بـ401 فيعمل الدخول القديم (اسم المستخدم وكلمة السر والكود) كما هو.
import { billSite, curFor, activeOffer, offerHits, offerPrice, loadOffers } from './bill_site.mjs';      // 2.81 الاشتراك بالدفع اليدوي
import { library, coffee } from './nc_library.mjs';
import { ncApi, ncGuestInfo, ncHealth, ncClean, ncSweep } from './nc_do.mjs';
export { NcRoom, NcLobby } from './nc_do.mjs';
const json = (o, s = 200, h) => new Response(JSON.stringify(o), { status: s, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }, h || {}) });
const now = () => Math.floor(Date.now() / 1000);
const b64uDec = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
let certs = { at: 0, keys: null }, verifierOverride = null;
async function accessKeys(team) {
  if (certs.keys && Date.now() - certs.at < 3600e3) return certs.keys;
  const r = await fetch('https://' + team + '.cloudflareaccess.com/cdn-cgi/access/certs'); if (!r.ok) throw new Error('certs');
  const j = await r.json(), keys = {}; for (const k of j.keys || []) keys[k.kid] = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  certs = { at: Date.now(), keys }; return keys;
}
async function verifyAccess(req, env) {
  if (verifierOverride) return verifierOverride(req, env);
  const tok = req.headers.get('cf-access-jwt-assertion'); if (!tok || !env.ACCESS_TEAM || !env.SITE_AUD) return null;
  const p = tok.split('.'); if (p.length !== 3) return null;
  let h, c; try { h = JSON.parse(new TextDecoder().decode(b64uDec(p[0]))); c = JSON.parse(new TextDecoder().decode(b64uDec(p[1]))); } catch (e) { return null; }
  if (h.alg !== 'RS256') return null; const keys = await accessKeys(env.ACCESS_TEAM).catch(() => null), key = keys && keys[h.kid]; if (!key) return null;
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uDec(p[2]), new TextEncoder().encode(p[0] + '.' + p[1])))) return null;
  const aud = Array.isArray(c.aud) ? c.aud : [c.aud]; if (aud.indexOf(env.SITE_AUD) < 0) return null;
  const t = now(); if (!c.exp || c.exp < t - 60 || (c.nbf && c.nbf > t + 60)) return null;
  if (c.iss && c.iss !== 'https://' + env.ACCESS_TEAM + '.cloudflareaccess.com') return null;
  const email = String(c.email || '').trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { email } : null;
}
// 1.88 رقم واتساب الأخصائي (طلب المالك 2026-11-28) لسهولة التواصل: عمود wa يُضاف مرة بأمان (الخطأ «موجود» يُتجاهل)، ولا يمس استعلام الرخصة
let waReady = null; const ensureWa = (db) => waReady || (waReady = db.prepare('ALTER TABLE specialists ADD COLUMN wa TEXT').run().catch(() => { }));
const AR_DIG = '٠١٢٣٤٥٦٧٨٩', FA_DIG = '۰۱۲۳۴۵۶۷۸۹';
export function normWa(v) { let t = String(v || '').replace(/[٠-٩۰-۹]/g, (d) => String(AR_DIG.indexOf(d) >= 0 ? AR_DIG.indexOf(d) : FA_DIG.indexOf(d))).replace(/[\s\-().]/g, ''); if (t.startsWith('00')) t = '+' + t.slice(2); return /^\+[1-9]\d{7,14}$/.test(t) ? t : ''; }
// 2.35 ملف الأخصائي أول دخول (موافقة المالك 2026-12-07): عمود prof (JSON منقّى) يُضاف مرة بأمان، ويصل لوحة الإدارة.
// الجوال يُحفظ أيضاً في wa (نفس عمود 1.88). الشهادة نفسها لا تُرفع، فقط علامة «مرفوعة على جهازه».
let pfReady = null; const ensurePf = (db) => pfReady || (pfReady = db.prepare('ALTER TABLE specialists ADD COLUMN prof TEXT').run().catch(() => { }));
const ptxt = (v, n) => String(v == null ? '' : v).replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/https?:\/\/\S*|www\.\S*/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const SOC = { ig: /^(www\.)?instagram\.com$/, fb: /^(www\.|m\.)?(facebook|fb)\.com$/, tt: /^(www\.)?tiktok\.com$/, yt: /^(www\.|m\.)?(youtube\.com|youtu\.be)$/ };
const surl = (k, v) => { let u = String(v || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { const x = new URL(u); return x.protocol === 'https:' && SOC[k].test(x.hostname.toLowerCase()) && !x.username && !x.password ? ('https://' + x.hostname.toLowerCase() + x.pathname + x.search).slice(0, 160) : ''; } catch (e) { return ''; } };
export function normProf(o) {
  o = o && typeof o === 'object' ? o : {}; const so = o.so && typeof o.so === 'object' ? o.so : {}, p = {
    tt: ptxt(o.tt, 20), nm: ptxt(o.nm, 60), sx: o.sx === 'f' ? 'f' : o.sx === 'm' ? 'm' : '', nat: ptxt(o.nat, 40), ph: normWa(o.ph), phs: o.phs ? 1 : 0,
    sp: ptxt(o.sp, 80), md: ['on', 'cl', 'mx'].indexOf(o.md) >= 0 ? o.md : '', gov: ptxt(o.gov, 40), cln: ptxt(o.cln, 60), ncl: ['0', '1', '2', '3'].indexOf(String(o.ncl)) >= 0 ? String(o.ncl) : '',
    bio: ptxt(o.bio, 300), so: {}, lic: o.lic ? 1 : 0 };
  for (const k of Object.keys(SOC)) { const u = surl(k, so[k]); if (u) p.so[k] = u; }
  const miss = ['nm', 'sx', 'nat', 'ph', 'sp', 'md', 'gov', 'ncl'].filter((k) => !p[k]); return { p, miss };
}
async function profile(req, env) {
  const who = (await verifyAccess(req, env)) || (await session(req, env)); if (!who) return json({ ok: false, code: 'access', error: 'سجّل الدخول أولاً' }, 401);
  if (req.method !== 'POST') return json({ ok: false, code: 'method' }, 405); let J = {}; try { J = JSON.parse((await req.text()).slice(0, 6000) || '{}'); } catch (e) { return json({ ok: false, code: 'json' }, 400); }
  if (J.prof) {
    const { p, miss } = normProf(J.prof); if (miss.length) return json({ ok: false, code: 'prof', miss, error: miss.indexOf('ph') >= 0 ? 'اكتب رقم الجوال صحيحاً بمفتاح الدولة' : 'كمّل الخانات المطلوبة' }, 400);
    p.at = now(); await ensureWa(env.ADB); await ensurePf(env.ADB);
    const r = await env.ADB.prepare('UPDATE specialists SET prof = ?, wa = ?, updated = ? WHERE email = ?').bind(JSON.stringify(p), p.ph, now(), who.email).run();
    if (!r.meta || !r.meta.changes) return json({ ok: false, code: 'none', error: 'بريدك غير مضاف إلى «زنها Pro» بعد' }, 403);
    return json({ ok: true, prof: p });
  }
  const wa = normWa(J.wa); if (!wa) return json({ ok: false, code: 'wa', error: 'اكتب رقم واتساب صحيحاً بمفتاح الدولة، مثل ‎+201001234567' }, 400);
  await ensureWa(env.ADB); const r = await env.ADB.prepare('UPDATE specialists SET wa = ?, updated = ? WHERE email = ?').bind(wa, now(), who.email).run();
  if (!r.meta || !r.meta.changes) return json({ ok: false, code: 'none', error: 'بريدك غير مضاف إلى «زنها Pro» بعد' }, 403);
  return json({ ok: true, wa });
}
async function lic(req, env) {
  const who = (await verifyAccess(req, env)) || (await session(req, env)); if (!who) return json({ ok: false, code: 'access', error: 'سجّل الدخول أولاً', google: !!env.GOOGLE_CID }, 401);
  if (!env.ADB) return json({ ok: false, code: 'db', error: 'قاعدة الأخصائيين غير مربوطة' }, 500);
  const s = await env.ADB.prepare('SELECT name, exp, status, lic, devmax FROM specialists WHERE email = ?').bind(who.email).first().catch(() => null);
  if (!s || !s.lic) return json({ ok: false, code: 'none', email: who.email, error: 'بريدك غير مضاف إلى «زنها Pro» بعد' }, 403);
  if (s.status === 'off') return json({ ok: false, code: 'off', email: who.email, error: 'حسابك موقوف حالياً' }, 403);
  if (s.exp && s.exp < now()) return json({ ok: false, code: 'expired', email: who.email, trial: s.status === 'trial' ? 1 : 0, error: s.status === 'trial' ? 'انتهت تجربتك المجانية (' + TRIAL_DAYS + ' يوماً). اطلب تفعيل اشتراكك من إدارة «زنها»، وبياناتك محفوظة.' : 'انتهى اشتراكك في «زنها Pro». تواصل مع الإدارة للتجديد.' }, 403);
  // حد الأجهزة (يحدده المدير؛ 0 = بلا حد): جهاز جديد بعد بلوغ الحد يُرفض حتى يحرّر المدير جهازاً
  const u = new URL(req.url), dev = String(u.searchParams.get('d') || ''), label = String(u.searchParams.get('l') || '').slice(0, 60);
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(dev)) return json({ ok: false, code: 'dev', error: 'رمز الجهاز غير صالح' }, 400);
  const known = await env.ADB.prepare('SELECT dev FROM spdevices WHERE email = ? AND dev = ?').bind(who.email, dev).first().catch(() => null), max = s.devmax == null ? 2 : +s.devmax;
  if (!known) {
    const c = await env.ADB.prepare('SELECT COUNT(*) AS n FROM spdevices WHERE email = ?').bind(who.email).first().catch(() => ({ n: 0 }));
    if (max > 0 && c && c.n >= max) return json({ ok: false, code: 'devices', email: who.email, max, error: 'بلغت حد الأجهزة المسموح لك (' + max + '). اطلب من الإدارة تحرير جهاز قديم ثم أعد المحاولة.' }, 403);
    await env.ADB.prepare('INSERT INTO spdevices (email, dev, label, first, last) VALUES (?, ?, ?, ?, ?)').bind(who.email, dev, label, now(), now()).run();
  } else await env.ADB.prepare('UPDATE spdevices SET last = ?, label = COALESCE(NULLIF(?, \'\'), label) WHERE email = ? AND dev = ?').bind(now(), label, who.email, dev).run().catch(() => { });
  await env.ADB.prepare('UPDATE specialists SET last_seen = ? WHERE email = ?').bind(now(), who.email).run().catch(() => { });
  await ensureWa(env.ADB); await ensurePf(env.ADB); const w = await env.ADB.prepare('SELECT wa, prof FROM specialists WHERE email = ?').bind(who.email).first().catch(() => null);
  let prof = null; try { prof = w && w.prof ? JSON.parse(w.prof) : null; } catch (e) { prof = null; }
  return json({ ok: true, email: who.email, name: s.name, lic: s.lic, trial: s.status === 'trial' ? 1 : 0, exp: s.exp || 0, needWa: w && w.wa ? 0 : 1, needProf: prof ? 0 : 1, prof });
}

// ================= 1.65 دخول Google + كلمة سر الحساب + التجربة المجانية (خطة «زنها السحابي» المرحلة 1)
// - Google: رمز الهوية (ID token) من زر Google يُتحقق منه هنا (RS256، الجمهور GOOGLE_CID، البريد موثّق). أول دخول لبريد غير مسجّل = تجربة 14 يوماً
//   برخصة يوقّعها الخادم بمفتاح التجارب (TRIAL_PRIV، سرّ) لا بمفتاح المدير؛ «زنها Pro» يقبلها فقط إن كانت trial:1 ومدتها ≤ 15 يوماً. تجربة واحدة لكل بريد.
// - كلمة سر الحساب: تُشتق في المتصفح (PBKDF2 310 ألف) فيصل الخادمَ ناتجها فقط، ويحفظ هنا بصمته (SHA-256 مع ملح عشوائي) — بلا كلفة معالجة على الخادم.
// - الجلسة: ملف تعريف ارتباط موقّع (HMAC، SESSION_KEY) HttpOnly وSecure وSameSite=Strict، 30 يوماً.
const TRIAL_DAYS = 14, SES_DAYS = 30;
const AUTH_DDL = ['CREATE TABLE IF NOT EXISTS spauth (email TEXT PRIMARY KEY, h TEXT NOT NULL, salt TEXT NOT NULL, created INTEGER, updated INTEGER)', 'CREATE TABLE IF NOT EXISTS sptry (k TEXT PRIMARY KEY, n INTEGER NOT NULL, t INTEGER NOT NULL)'];
let authInit = null; const initAuth = (db) => authInit || (authInit = Promise.all(AUTH_DDL.map((q) => db.prepare(q).run())).catch((e) => { authInit = null; throw e; }));
const b64uEnc = (u8) => btoa(String.fromCharCode(...new Uint8Array(u8))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const tenc = new TextEncoder(), normEm = (e) => String(e || '').trim().toLowerCase(), emOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 120;
async function hmacKey(env) { return crypto.subtle.importKey('raw', tenc.encode(String(env.SESSION_KEY || '')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']); }
async function session(req, env) {
  if (!env.SESSION_KEY) return null; const m = /(?:^|;\s*)zs=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)/.exec(req.headers.get('cookie') || ''); if (!m) return null;
  if (!(await crypto.subtle.verify('HMAC', await hmacKey(env), b64uDec(m[2]), tenc.encode(m[1])))) return null;
  let p; try { p = JSON.parse(new TextDecoder().decode(b64uDec(m[1]))); } catch (e) { return null; }
  return p && p.exp > now() && emOk(p.em) ? { email: p.em, via: p.via } : null;
}
async function setSession(env, em, via, extra) {
  const p = b64uEnc(tenc.encode(JSON.stringify({ em, via, exp: now() + SES_DAYS * 86400 }))), sig = b64uEnc(await crypto.subtle.sign('HMAC', await hmacKey(env), tenc.encode(p)));
  return json(Object.assign({ ok: true, email: em }, extra || {}), 200, { 'set-cookie': 'zs=' + p + '.' + sig + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + SES_DAYS * 86400 });
}
async function tooMany(db, k, lim, win) { const t = now(), r = await db.prepare('SELECT n, t FROM sptry WHERE k = ?').bind(k).first(); if (r && t - r.t < win && r.n >= lim) return true; await db.prepare('INSERT INTO sptry (k, n, t) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN ? - sptry.t >= ? THEN 1 ELSE sptry.n + 1 END, t = CASE WHEN ? - sptry.t >= ? THEN ? ELSE sptry.t END').bind(k, t, t, win, t, win, t).run(); return false; }
// 2.63 ضيوف Nutrition Coffee: كوكي «zng» لغرفة واحدة ١٢ ساعة، موقّع بنفس مفتاح الجلسات مع بادئة مختلفة (مايتقبلش كجلسة أخصائي ولا العكس)
const GUEST_H = 12;
async function guestSession(req, env) {
  if (!env.SESSION_KEY) return null; const m = /(?:^|;\s*)zng=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)/.exec(req.headers.get('cookie') || ''); if (!m) return null;
  if (!(await crypto.subtle.verify('HMAC', await hmacKey(env), b64uDec(m[2]), tenc.encode('ng.' + m[1])))) return null;
  let p; try { p = JSON.parse(new TextDecoder().decode(b64uDec(m[1]))); } catch (e) { return null; }
  return p && p.exp > now() && /^[a-z0-9]{10}$/.test(p.r || '') && /^g[a-z0-9]{15}$/.test(p.g || '') && /^[a-z0-9]{12}$/.test(p.id || '') ? { email: 'g:' + p.id, guest: true, room: p.r, gk: p.g, name: String(p.nm || 'ضيف').slice(0, 40) } : null;
}
async function guestApi(req, env, url) {
  const ipk = b64uEnc(await crypto.subtle.digest('SHA-256', tenc.encode('ip|' + ipOf(req)))).slice(0, 16);
  if (url.pathname === '/api/ncg/info' && req.method === 'GET') {
    if (env.ADB) { await initAuth(env.ADB); if (await tooMany(env.ADB, 'ngi:' + ipk, 120, 3600)) return json({ ok: false, code: 'slow', error: 'محاولات كتير. استنى شوية.' }, 429); }
    const j = await ncGuestInfo(env, url.searchParams.get('r'), url.searchParams.get('g')), g = await guestSession(req, env);
    return json(Object.assign(j, { me: g && g.room === url.searchParams.get('r') && g.gk === url.searchParams.get('g') ? { name: g.name } : null }), j.ok ? 200 : j.code === 'ended' ? 410 : 403);
  }
  if (url.pathname === '/api/ncg/join' && req.method === 'POST') {
    if (!env.SESSION_KEY) return json({ ok: false, code: 'off', error: 'دخول الضيوف مش متفعّل على الخادم' }, 503);
    let J = {}; try { J = JSON.parse((await req.text()).slice(0, 2000) || '{}'); } catch (e) { return json({ ok: false, code: 'json' }, 400); }
    const nm = ncClean(J.name, 40); if (nm.length < 2) return json({ ok: false, code: 'name', error: 'اكتب اسمك (حرفين على الأقل)' }, 400);
    if (env.ADB) { await initAuth(env.ADB); if (await tooMany(env.ADB, 'ngj:' + ipk, 30, 3600)) return json({ ok: false, code: 'slow', error: 'محاولات دخول كتير من نفس الشبكة. جرّب بعد شوية.' }, 429); }
    const j = await ncGuestInfo(env, J.r, J.g); if (!j.ok) return json(j, j.code === 'ended' ? 410 : 403);
    const old = await guestSession(req, env), id = old && old.room === J.r && old.gk === J.g ? old.email.slice(2) : Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
    const p = b64uEnc(tenc.encode(JSON.stringify({ id, r: J.r, g: J.g, nm: nm + ' (ضيف)', exp: now() + GUEST_H * 3600 }))), sig = b64uEnc(await crypto.subtle.sign('HMAC', await hmacKey(env), tenc.encode('ng.' + p)));
    return json({ ok: true, room: j.room }, 200, { 'set-cookie': 'zng=' + p + '.' + sig + '; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=' + GUEST_H * 3600 });
  }
  if (url.pathname === '/api/ncg/health' && req.method === 'GET') return json(await ncHealth(env));   // 2.65: مفاتيح الصوت شغالة؟ (نعم/لا بس)
  if (url.pathname === '/api/ncg/leave' && req.method === 'POST') return json({ ok: true }, 200, { 'set-cookie': 'zng=; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=0' });
  return json({ ok: false, code: 'path' }, 404);
}
const ipOf = (req) => req.headers.get('cf-connecting-ip') || 'x';
let gcerts = { at: 0, keys: null }, gOverride = null;
async function googleKeys() {
  if (gcerts.keys && Date.now() - gcerts.at < 3600e3) return gcerts.keys;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs'); if (!r.ok) throw new Error('gcerts'); const j = await r.json(), keys = {};
  for (const k of j.keys || []) keys[k.kid] = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']); gcerts = { at: Date.now(), keys }; return keys;
}
async function verifyGoogle(tok, env) {
  if (gOverride) return gOverride(tok); if (!env.GOOGLE_CID) return null; const p = String(tok || '').split('.'); if (p.length !== 3) return null;
  let h, c; try { h = JSON.parse(new TextDecoder().decode(b64uDec(p[0]))); c = JSON.parse(new TextDecoder().decode(b64uDec(p[1]))); } catch (e) { return null; }
  if (h.alg !== 'RS256') return null; const keys = await googleKeys().catch(() => null), key = keys && keys[h.kid]; if (!key) return null;
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uDec(p[2]), tenc.encode(p[0] + '.' + p[1])))) return null;
  const t = now(); if (c.aud !== env.GOOGLE_CID || !['accounts.google.com', 'https://accounts.google.com'].includes(c.iss) || !c.exp || c.exp < t - 60 || c.email_verified !== true) return null;
  const em = normEm(c.email); return emOk(em) ? { email: em, name: String(c.name || c.given_name || em.split('@')[0]).slice(0, 60) } : null;
}
async function trialLic(env, em, name) {      // نفس شكل رخصة البريد (t:'em') مع trial:1، موقّعة بمفتاح التجارب ECDSA P-256 كما يوقّع المدير
  const jwk = JSON.parse(env.TRIAL_PRIV), k = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), t = now();
  const pl = { v: 1, t: 'em', u: 'em:' + em, em, n: name, iat: t, exp: t + TRIAL_DAYS * 86400, trial: 1 }, p = b64uEnc(tenc.encode(JSON.stringify(pl)));
  return { lic: p + '.' + b64uEnc(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, tenc.encode(p))), exp: pl.exp };
}
async function authApi(req, env, path) {
  if (req.method !== 'POST') return json({ ok: false, code: 'method' }, 405); if (!env.ADB) return json({ ok: false, code: 'db', error: 'قاعدة الأخصائيين غير مربوطة' }, 500);
  if (!env.SESSION_KEY) return json({ ok: false, code: 'off', error: 'الدخول بـ Google غير مفعّل بعد' }, 503); await initAuth(env.ADB);
  const db = env.ADB; let J = {}; try { J = JSON.parse((await req.text()).slice(0, 8000) || '{}'); } catch (e) { return json({ ok: false, code: 'json' }, 400); }
  const ipk = b64uEnc(await crypto.subtle.digest('SHA-256', tenc.encode('ip|' + ipOf(req)))).slice(0, 16);      // العنوان لا يُحفظ نصاً
  if (path === '/api/auth/google') {
    if (await tooMany(db, 'g:' + ipk, 30, 3600)) return json({ ok: false, code: 'slow', error: 'محاولات كثيرة. حاول بعد قليل.' }, 429);
    const g = await verifyGoogle(J.cred, env); if (!g) return json({ ok: false, code: 'google', error: 'تعذّر التحقق من حساب Google. حاول مرة أخرى.' }, 401);
    let s = await db.prepare('SELECT status, exp FROM specialists WHERE email = ?').bind(g.email).first(), trial = 0;
    if (!s) {      // أول دخول: تجربة مجانية بلا إذن الإدارة — مرة واحدة لكل بريد، وحد للتسجيلات الجديدة لكل عنوان وللخادم كله يومياً
      if (!env.TRIAL_PRIV) return json({ ok: false, code: 'none', email: g.email, error: 'بريدك غير مضاف إلى «زنها Pro» بعد. اطلب من الإدارة إضافته.' }, 403);
      if (await tooMany(db, 'tip:' + ipk, 3, 86400) || await tooMany(db, 'tday', 200, 86400)) return json({ ok: false, code: 'slow', error: 'تعذّر بدء تجربة جديدة الآن. حاول غداً أو تواصل مع الإدارة.' }, 429);
      const tl = await trialLic(env, g.email, g.name);
      await db.prepare('INSERT INTO specialists (email, name, exp, status, lic, created, updated, updated_by, note, devmax) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(g.email, g.name, tl.exp, 'trial', tl.lic, now(), now(), 'google-trial', 'تجربة مجانية ' + TRIAL_DAYS + ' يوماً (دخول Google)', 2).run(); trial = 1;
    }
    const pw = await db.prepare('SELECT email FROM spauth WHERE email = ?').bind(g.email).first();
    return setSession(env, g.email, 'g', { trial, hasPw: !!pw, name: g.name });
  }
  if (path === '/api/auth/password') {
    const em = normEm(J.email), h = String(J.h || ''); if (!emOk(em) || !/^[A-Za-z0-9_-]{40,90}$/.test(h)) return json({ ok: false, code: 'bad', error: 'اكتب البريد وكلمة السر' }, 400);
    if (await tooMany(db, 'pe:' + em, 5, 900) || await tooMany(db, 'pi:' + ipk, 30, 900)) return json({ ok: false, code: 'slow', error: 'محاولات كثيرة. انتظر ربع ساعة ثم حاول.' }, 429);
    const a = await db.prepare('SELECT h, salt FROM spauth WHERE email = ?').bind(em).first(), d = b64uEnc(await crypto.subtle.digest('SHA-256', tenc.encode((a ? a.salt : 'x') + '|' + h)));
    let same = !!a && d.length === a.h.length; if (same) { const x = tenc.encode(d), y = tenc.encode(a.h); let r = 0; for (let i = 0; i < x.length; i++) r |= x[i] ^ y[i]; same = r === 0; }      // مقارنة بزمن ثابت
    if (!same) return json({ ok: false, code: 'wrong', error: 'البريد أو كلمة السر غير صحيحة' }, 401);
    await db.prepare('DELETE FROM sptry WHERE k = ?').bind('pe:' + em).run(); return setSession(env, em, 'p', { hasPw: true });
  }
  const me = await session(req, env); if (!me) return json({ ok: false, code: 'auth', error: 'سجّل الدخول أولاً' }, 401);
  if (path === '/api/auth/setpw') {
    const h = String(J.h || ''); if (!/^[A-Za-z0-9_-]{40,90}$/.test(h)) return json({ ok: false, code: 'bad' }, 400);
    const ex = await db.prepare('SELECT h, salt FROM spauth WHERE email = ?').bind(me.email).first();
    if (ex && me.via !== 'g') {      // 1.66: بجلسة كلمة السر يلزم إثبات كلمة السر الحالية؛ بجلسة Google («نسيت كلمة السر») يكفي الدخول
      const o = String(J.old || ''), d0 = /^[A-Za-z0-9_-]{40,90}$/.test(o) ? b64uEnc(await crypto.subtle.digest('SHA-256', tenc.encode(ex.salt + '|' + o))) : ''; let same = d0.length === ex.h.length; if (same) { let r = 0; for (let i = 0; i < d0.length; i++) r |= d0.charCodeAt(i) ^ ex.h.charCodeAt(i); same = r === 0; }
      if (!same) return json({ ok: false, code: 'old', error: o ? 'كلمة السر الحالية غير صحيحة' : 'لتغيير كلمة السر ادخل بـ Google أو اكتب كلمة السر الحالية' }, 403);
    }
    const salt = b64uEnc(crypto.getRandomValues(new Uint8Array(16))), d = b64uEnc(await crypto.subtle.digest('SHA-256', tenc.encode(salt + '|' + h)));
    await db.prepare('INSERT INTO spauth (email, h, salt, created, updated) VALUES (?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET h = excluded.h, salt = excluded.salt, updated = excluded.updated').bind(me.email, d, salt, now(), now()).run();
    return json({ ok: true });
  }
  if (path === '/api/auth/logout') return json({ ok: true }, 200, { 'set-cookie': 'zs=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0' });
  return json({ ok: false, code: 'path' }, 404);
}
// 2.80 اشتراكات «زنها Pro» (المرحلة 1): الكتالوج المنشور بعملة البلد — للأخصائي المسجّل بس. مخفي لحد ما المالك يشغّل «اظهر الأسعار»
// (أو بريده في قايمة التجربة). الجداول بيعملها خادم الإدارة؛ لو مش موجودة = مخفي. ومفيش أي بيانات دفع هنا (دي في المرحلة 2 وقت الشراء)
const BCURS = ['EGP', 'SAR', 'USD'];
const BGATE = { paymob: 'PAYMOB_SECRET_KEY', fawry: 'FAWRY_SECRET_KEY', stripe: 'STRIPE_SECRET_KEY', moyasar: 'MOYASAR_SECRET_KEY', tap: 'TAP_SECRET_KEY' };      // البوابة ماتظهرش غير لو سرّها متظبط على الخادم ده كمان
async function billCatalog(req, env, who) {
  const db = env.ADB; if (!db) return json({ ok: true, hidden: true });
  let vis = '0', prev = [], row = null; try { const k = (await db.prepare("SELECT k, v FROM billing_kv WHERE k IN ('visible', 'preview')").all()).results || []; k.forEach((r) => { if (r.k === 'visible') vis = r.v; else prev = JSON.parse(r.v || '[]'); }); row = await db.prepare("SELECT ver, data FROM plan_catalog WHERE status = 'live' ORDER BY ver DESC LIMIT 1").first(); } catch (e) { return json({ ok: true, hidden: true }); }
  const pv = !!who && Array.isArray(prev) && prev.indexOf(who.email) >= 0; if (!row || (vis !== '1' && !pv)) return json({ ok: true, hidden: true });      // 3.10: who = null للصفحة العامة = المنشور بس، من غير قايمة التجربة
  let C; try { C = JSON.parse(row.data); } catch (e) { return json({ ok: true, hidden: true }); }
  const u = new URL(req.url), ctry = String((req.cf && req.cf.country) || req.headers.get('cf-ipcountry') || '').toUpperCase(), cbc = C.currencyByCountry || {}, want = String(u.searchParams.get('cur') || '').toUpperCase();
  const cur = pv && BCURS.indexOf(want) >= 0 ? want : curFor(C, ctry),      // 3.10: العملة ثابتة حسب البلد، وقايمة التجربة بس تقدر تبدّل عشان تراجع
    durs = Array.isArray(C.durations) ? C.durations : [12, 6, 3, 1];
  const ofr = activeOffer(await loadOffers(db), ctry);
  const plans = (C.plans || []).filter((p) => p.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0)).map((p) => {
    const pr = ((C.prices || {})[p.id] || {})[cur] || {}, price = {}; durs.forEach((m) => { if (pr[m] != null) price[m] = +pr[m]; });
    let was = null; if (ofr && p.buy !== false) Object.keys(price).forEach((m) => { if (offerHits(ofr, p.id, m)) { was = was || {}; was[m] = price[m]; price[m] = offerPrice(price[m], ofr.pct); } });      // 3.10 العرض الخاص
    return { id: p.id, name: p.name, tagline: p.tagline, badge: p.badge, highlight: !!p.highlight, buy: p.buy !== false, limits: p.limits, points: p.points, support: p.support, features: p.features, price, was };
  });
  const addons = (C.addons || []).filter((a) => a.on !== false && a.prices && a.prices[cur] != null).map((a) => ({ id: a.id, name: a.name, kind: a.kind, price: +a.prices[cur] }));
  let methods = []; try { methods = ((await db.prepare('SELECT id, kind, label, countries, eta FROM pay_methods WHERE enabled = 1 ORDER BY ord').all()).results || []).filter((m) => { const c = String(m.countries || '').split(','); return (!BGATE[m.kind] || !!env[BGATE[m.kind]]) && (c.indexOf('*') >= 0 || c.indexOf(ctry) >= 0); }).map((m) => ({ id: m.id, kind: m.kind, label: m.label, eta: m.eta || '' })); } catch (e) { methods = []; }
  return json({ ok: true, hidden: false, preview: vis !== '1' ? 1 : 0, ver: row.ver, cur, curs: pv ? BCURS : [cur], country: ctry, offer: ofr ? { name: ofr.name, text: ofr.text || '', pct: ofr.pct, to: ofr.to, plans: ofr.plans || [], durs: ofr.durs || [] } : null, durations: durs, plans, addons, trialDays: C.trialDays, trialPlan: C.trialPlan, founders: C.founders || { on: false }, vatIncluded: C.vatIncluded !== false, contactWa: C.contactWa || '', methods });
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/profile') { try { return await profile(req, env); } catch (e) { return json({ ok: false, code: 'server', error: 'خطأ في الخادم' }, 500); } }
    if (url.pathname === '/api/lic') { try { return await lic(req, env); } catch (e) { return json({ ok: false, code: 'server', error: 'خطأ في الخادم' }, 500); } }
    if(url.pathname==='/api/grams-foods'&&req.method==='GET'){
      try {
        const who=(await verifyAccess(req,env))||(await session(req,env));
        if(!who)return json({ok:false},401);
        const sp=await env.ADB.prepare('SELECT lic,status,exp FROM specialists WHERE email=?').bind(who.email).first();
        if(!sp?.lic||sp.status==='off'||(sp.exp&&sp.exp<now()))return json({ok:false},403);
        const rows=await env.ADB.prepare("SELECT payload FROM grams_foods WHERE status='active'").all();
        return Response.json({ok:true,foods:rows.results.map(r=>JSON.parse(r.payload))},{headers:{'Cache-Control':'private, no-store'}});
      }catch(e){return json({ok:false,error:'تعذّر تحميل الأغذية المعتمدة'},503)}
    }
    if (url.pathname.startsWith('/api/nc/')) {                       // 2.61 Nutrition Coffee: غرف لحظية للأخصائيين المسجّلين فقط
      try {
        const who = (await verifyAccess(req, env)) || (await session(req, env));
        if (who && (url.pathname === '/api/nc/library' || url.pathname === '/api/nc/coffee')) {
          const sp = await env.ADB.prepare('SELECT lic,status,exp FROM specialists WHERE email=?').bind(who.email).first();
          if (!sp?.lic || sp.status === 'off' || (sp.exp && sp.exp < now())) return json({ok:false,error:'مطلوب حساب أخصائي فعّال'},403);
        }
        if (url.pathname === '/api/nc/library') return await library(req, env, who);
        if (url.pathname === '/api/nc/coffee') return await coffee(req, env, who);
        if (!who) { const g = await guestSession(req, env); if (g) return await ncApi(req, env, url, g, g.name); return json({ ok: false, code: 'access', error: 'سجّل الدخول أولاً' }, 401); }
        let nm = ''; try { const r = env.ADB ? await env.ADB.prepare('SELECT name, prof FROM specialists WHERE email = ?').bind(who.email).first() : null; const pf = r && r.prof ? JSON.parse(r.prof) : null; nm = (pf && pf.nm) || (r && r.name) || ''; } catch (e) { nm = ''; }
        return await ncApi(req, env, url, who, String(nm || who.email.split('@')[0]).slice(0, 40));
      } catch (e) { return json({ ok: false, code: 'server', error: 'خطأ في الخادم' }, 500); }
    }
    if (url.pathname.startsWith('/api/ncg/')) { try { return await guestApi(req, env, url); } catch (e) { return json({ ok: false, code: 'server', error: 'خطأ في الخادم' }, 500); } }
    if (url.pathname === '/api/billing/public' && req.method === 'GET') { try { const r = await billCatalog(req, env, null); const h = new Headers(r.headers); h.set('cache-control', 'private, max-age=60'); return new Response(r.body, { status: r.status, headers: h }); } catch (e) { return json({ ok: false, code: 'server', error: 'خطأ في الخادم' }, 500); } }      // 3.10 صفحة الاشتراكات العامة جنب تسجيل الدخول
    if (url.pathname === '/api/billing/catalog' && req.method === 'GET') { try { const who = (await verifyAccess(req, env)) || (await session(req, env)); if (!who) return json({ ok: false, code: 'access', error: 'سجّل الدخول أولاً' }, 401); return await billCatalog(req, env, who); } catch (e) { return json({ ok: true, hidden: true }); } }
    if (/^\/api\/billing\/(mine|order|receipt|cancel)$/.test(url.pathname)) { try { const who = (await verifyAccess(req, env)) || (await session(req, env)); if (!who) return json({ ok: false, code: 'access', error: 'سجّل الدخول أولاً' }, 401); return await billSite(req, env, url, who); } catch (e) { return json({ ok: false, code: 'server', error: 'خطأ في الخادم' }, 500); } }
    if (url.pathname.startsWith('/api/auth/')) { try { return await authApi(req, env, url.pathname); } catch (e) { return json({ ok: false, code: 'server', error: 'خطأ في الخادم' }, 500); } }
    return env.ASSETS.fetch(req);
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(ncSweep(env).catch(() => 0)); }      // 2.71: كنس الفيديو المؤقت كل ساعة (أي ملف عدّى عليه يوم)
};
export const _test = { reset: () => { certs = { at: 0, keys: null }; gcerts = { at: 0, keys: null }; authInit = null; waReady = null; pfReady = null; }, setVerifier: (f) => { verifierOverride = f; }, setGoogle: (f) => { gOverride = f; } };
