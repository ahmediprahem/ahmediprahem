// ================= 2.81 اشتراكات «زنها Pro» — المرحلة 2 (جهة الأخصائي على hessanu): طلب اشتراك بدفع يدوي + رفع الإيصال
// - السعر بيتحسب هنا من النسخة المنشورة بس (مش من المتصفح)، ولقطة الحدود بتتحفظ مع الاشتراك (اللي اشترى بسعر يفضل عليه).
// - الإيصال في R2 (RC = zenha-pay-receipts) ومش بيتقري غير من الإدارة، وبيتمسح بعد سنة (billSweep في zenha-admin).
// - الموافقة في الإدارة بس (رخصة جديدة بتتوقّع في متصفح المالك). مفيش هنا أي بيانات كارت ولا مفتاح بوابة.
const now = () => Math.floor(Date.now() / 1000);
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f\u007f<>]/g, ' ').trim().slice(0, n);
const rid = (n) => { const a = new Uint8Array(n), c = 'abcdefghijkmnpqrstuvwxyz23456789'; crypto.getRandomValues(a); return Array.from(a, (x) => c[x % c.length]).join(''); };
const CURS = ['EGP', 'SAR', 'USD'], MANUAL = ['vfcash', 'instapay', 'bank'], OPEN = ['await', 'review'];
const MAXR = 5 * 1048576, RTYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
// 3.10: العملة بتتحدد من البلد ومحدش يقدر يغيّرها: مصر = جنيه، السعودية = ريال، والباقي من جدول «عملة كل بلد» (وإلا دولار)
export const FIXCUR = { EG: 'EGP', SA: 'SAR' };
export function curFor(C, ctry) { const cbc = (C && C.currencyByCountry) || {}, c = FIXCUR[ctry] || cbc[ctry] || cbc['*'] || 'USD'; return CURS.indexOf(c) >= 0 ? c : 'USD'; }
// 3.10 العروض الخاصة (مناسبة زي اليوم الوطني): المالك بيعملها من الإدارة وبتتحفظ في billing_kv.offers.
// العرض الشغال = مفعّل، والوقت دلوقتي جوه مدته، وبلد الأخصائي ضمن بلاده؛ ولو أكتر من عرض، الأكبر خصم. الخصم بيتحسب هنا على الخادم بس.
export function activeOffer(list, ctry, t) {
  t = t || Math.floor(Date.now() / 1000); let best = null;
  (Array.isArray(list) ? list : []).forEach((o) => { if (!o || !o.on || !(o.pct > 0 && o.pct < 100) || !(o.from <= t && t < o.to)) return; const cs = Array.isArray(o.countries) ? o.countries : []; if (cs.indexOf('*') < 0 && cs.indexOf(ctry) < 0) return; if (!best || o.pct > best.pct) best = o; });
  return best;
}
export const offerHits = (o, plan, months) => !!o && (!(o.plans || []).length || o.plans.indexOf(plan) >= 0) && (!(o.durs || []).length || o.durs.indexOf(+months) >= 0);
export const offerPrice = (v, pct) => Math.max(1, Math.round(+v * (100 - pct) / 100));
export async function loadOffers(db) { try { const r = await db.prepare("SELECT v FROM billing_kv WHERE k = 'offers'").first(); const L = JSON.parse((r && r.v) || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
export function addMonths(ts, m) { const d = new Date(ts * 1000), day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + m); const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(day, last)); return Math.floor(d.getTime() / 1000); }
const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const bad = (s, code, error) => J({ ok: false, code, error }, s);
async function ready(db) { try { return !!(await db.prepare('SELECT id FROM mig WHERE id = 2').first()); } catch (e) { return false; } }
async function liveCat(db) { const r = await db.prepare("SELECT ver, data FROM plan_catalog WHERE status = 'live' ORDER BY ver DESC LIMIT 1").first(); if (!r) return null; try { return { ver: r.ver, C: JSON.parse(r.data) }; } catch (e) { return null; } }
async function canSee(db, email) {
  let vis = '0', prev = []; const k = (await db.prepare("SELECT k, v FROM billing_kv WHERE k IN ('visible', 'preview')").all()).results || [];
  k.forEach((r) => { if (r.k === 'visible') vis = r.v; else { try { prev = JSON.parse(r.v || '[]'); } catch (e) { prev = []; } } });
  return vis === '1' || (Array.isArray(prev) && prev.indexOf(email) >= 0);
}
const ctryOf = (req) => String((req.cf && req.cf.country) || req.headers.get('cf-ipcountry') || '').toUpperCase();
// الباقة الحالية (للعرض وللحدود على الخادم): اشتراك مدفوع شغال ← تجربة (باقة التجربة) ← حساب قديم شغال = «احترافي» لحد انتهاء رخصته (قرار المالك) ← «بداية»
export async function billPlan(db, email, cat) {
  const t = now(), s = await db.prepare("SELECT plan, lim, ends, founder FROM subscriptions WHERE email = ? AND status = 'active' AND ends > ? ORDER BY ends DESC LIMIT 1").bind(email, t).first().catch(() => null);
  if (s) { let lim = null; try { lim = JSON.parse(s.lim || 'null'); } catch (e) { lim = null; } return { plan: s.plan, lim, ends: s.ends, founder: !!s.founder, src: 'paid' }; }
  const sp = await db.prepare('SELECT exp, status FROM specialists WHERE email = ?').bind(email).first().catch(() => null), C = cat && cat.C;
  const limOf = (id) => { const p = C && (C.plans || []).find((x) => x.id === id); return p ? p.limits : null; };
  if (sp && sp.status === 'trial' && (!sp.exp || sp.exp > t)) { const id = (C && C.trialPlan) || 'pro'; return { plan: id, lim: limOf(id), ends: sp.exp || 0, src: 'trial' }; }
  if (sp && sp.status === 'active' && (!sp.exp || sp.exp > t)) return { plan: 'pro', lim: limOf('pro'), ends: sp.exp || 0, src: 'legacy' };
  return { plan: 'free', lim: limOf('free'), ends: 0, src: 'none' };
}
function methodPub(m) { let det = {}; try { det = JSON.parse(m.details || '{}') || {}; } catch (e) { det = {}; } return { id: m.id, kind: m.kind, label: m.label, instructions: m.instructions || '', details: det, eta: m.eta || '', fee_note: m.fee_note || '' }; }
function payOut(r) { return { id: r.id, plan: r.plan, months: r.months, amount: r.amount, currency: r.currency, method: r.method, status: r.status, note: r.status === 'rejected' ? r.note || '' : '', created: r.created, receipt: !!r.receipt_key, txn: r.txn || '', founder: !!r.founder, ends: r.status === 'approved' ? r.ends : 0 }; }

export async function billSite(req, env, url, who) {
  const db = env.ADB, p = url.pathname, email = String(who.email || '').toLowerCase();
  if (!db || !(await ready(db))) return bad(503, 'off', 'الاشتراك من البرنامج مش متاح لسه');
  if (!(await canSee(db, email))) return bad(403, 'hidden', 'الأسعار مش متاحة لسه');
  if (p === '/api/billing/mine' && req.method === 'GET') {
    const cat = await liveCat(db), cur = await billPlan(db, email, cat);
    const pays = (await db.prepare('SELECT p.*, s.plan, s.months, s.founder, s.ends FROM payments p LEFT JOIN subscriptions s ON s.id = p.sub_id WHERE p.email = ? ORDER BY p.created DESC LIMIT 12').bind(email).all()).results || [];
    const out = pays.map(payOut);
    for (let i = 0; i < pays.length; i++) if (OPEN.indexOf(pays[i].status) >= 0) { const m = await db.prepare('SELECT * FROM pay_methods WHERE id = ?').bind(pays[i].method).first(); if (m) out[i].order = { ref: pays[i].ref || '', method: methodPub(m) }; }      // بيانات التحويل للطلب المفتوح بس
    return J({ ok: true, current: cur, payments: out });
  }
  if (p === '/api/billing/order' && req.method === 'POST') {
    let o; try { o = JSON.parse((await req.text()).slice(0, 4000)); } catch (e) { return bad(400, 'json', 'طلب غير صالح'); }
    const cat = await liveCat(db); if (!cat) return bad(503, 'off', 'الأسعار مش متاحة');
    const C = cat.C, plan = (C.plans || []).find((x) => x.id === o.plan && x.visible !== false), months = +o.months, cur = curFor(C, ctryOf(req));      // 3.10: مش بناخد العملة من الطلب
    if (!plan || plan.buy === false) return bad(400, 'plan', 'الباقة دي مش متاحة للشراء من البرنامج');
    if ((C.durations || []).indexOf(months) < 0 || CURS.indexOf(cur) < 0) return bad(400, 'dur', 'اختار مدة وعملة صحيحة');
    const m = await db.prepare('SELECT * FROM pay_methods WHERE id = ? AND enabled = 1').bind(String(o.method || '')).first(), ctry = ctryOf(req), cs = m ? String(m.countries || '').split(',') : [];
    if (!m || MANUAL.indexOf(m.kind) < 0 || (cs.indexOf('*') < 0 && cs.indexOf(ctry) < 0)) return bad(400, 'method', 'وسيلة الدفع دي مش متاحة في بلدك');
    const open = await db.prepare("SELECT id, status FROM payments WHERE email = ? AND status IN ('await', 'review') ORDER BY created DESC LIMIT 1").bind(email).first();
    if (open && open.status === 'review') return bad(409, 'review', 'عندك دفعة قيد المراجعة. استنى ردّ الإدارة أو الغيها الأول');
    // المؤسسين: اللي اتعلّم مؤسس قبل كده بيفضل بسعر النسخة اللي اشترى بيها (لو نفس الباقة والعملة)، والجديد بيتعلّم لو العدد لسه أقل من الحد
    let ver = cat.ver, PC = C, founder = 0;
    const fz = await db.prepare("SELECT price_ver FROM subscriptions WHERE email = ? AND founder = 1 AND status IN ('active', 'replaced') AND ends > ? ORDER BY ends DESC LIMIT 1").bind(email, now() - 7 * 86400).first();      // «طول ما اشتراكه شغال» + أسبوع سماح للتجديد
    if (fz) { founder = 1; const r = await db.prepare('SELECT data FROM plan_catalog WHERE ver = ?').bind(fz.price_ver).first(); try { const OC = r ? JSON.parse(r.data) : null; const op = OC && ((OC.prices || {})[plan.id] || {})[cur]; if (op && op[months] != null) { PC = OC; ver = fz.price_ver; } } catch (e) { } }
    else if (C.founders && C.founders.on) { const n = await db.prepare("SELECT COUNT(DISTINCT email) AS n FROM subscriptions WHERE founder = 1 AND status IN ('active', 'replaced', 'pending')").first(); if (!n || n.n < (+C.founders.limit || 100)) founder = 1; }
    let amount = ((PC.prices || {})[plan.id] || {})[cur] ? +PC.prices[plan.id][cur][months] : NaN; if (!isFinite(amount) || amount <= 0) return bad(400, 'price', 'السعر مش متاح للمدة والعملة دي');
    const ofr = activeOffer(await loadOffers(db), ctryOf(req)), cp = ((C.prices || {})[plan.id] || {})[cur];      // 3.10: العرض على سعر النسخة الحالية، والمؤسس بياخد الأقل
    if (offerHits(ofr, plan.id, months) && cp && cp[months] != null) amount = Math.min(amount, offerPrice(cp[months], ofr.pct));
    const lim = ((PC.plans || []).find((x) => x.id === plan.id) || plan).limits || null, t = now(), sid = 's_' + rid(14), pid = 'p_' + rid(14);
    const q = [db.prepare("INSERT INTO subscriptions (id, email, plan, months, currency, amount, price_ver, status, starts, ends, created, updated, founder, lim) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 0, 0, ?, ?, ?, ?)").bind(sid, email, plan.id, months, cur, amount, ver, t, t, founder, JSON.stringify(lim)),
      db.prepare("INSERT INTO payments (id, sub_id, email, method, amount, currency, ref, txn, receipt_key, status, note, created) VALUES (?, ?, ?, ?, ?, ?, ?, '', '', 'await', '', ?)").bind(pid, sid, email, m.id, amount, cur, pid.slice(2, 10).toUpperCase(), t)];
    if (open) { q.unshift(db.prepare("UPDATE payments SET status = 'cancelled' WHERE id = ? AND status = 'await'").bind(open.id)); q.unshift(db.prepare("UPDATE subscriptions SET status = 'void' WHERE id = (SELECT sub_id FROM payments WHERE id = ?)").bind(open.id)); }
    await db.batch(q);
    return J({ ok: true, id: pid, ref: pid.slice(2, 10).toUpperCase(), amount, currency: cur, plan: plan.id, months, founder: !!founder, method: methodPub(m) });
  }
  const rm = /^\/api\/billing\/(receipt|cancel)$/.exec(p);
  if (rm && req.method === 'POST') {
    const id = String(url.searchParams.get('id') || ''); if (!/^p_[a-z0-9]{14}$/.test(id)) return bad(400, 'id', 'رقم الدفعة غير صالح');
    const r = await db.prepare('SELECT * FROM payments WHERE id = ? AND email = ?').bind(id, email).first(); if (!r) return bad(404, 'none', 'الدفعة مش موجودة');
    if (OPEN.indexOf(r.status) < 0) return bad(409, 'state', 'الدفعة دي اتحسمت');
    if (rm[1] === 'cancel') {
      await db.batch([db.prepare("UPDATE payments SET status = 'cancelled', receipt_key = '' WHERE id = ?").bind(id), db.prepare("UPDATE subscriptions SET status = 'void', updated = ? WHERE id = ?").bind(now(), r.sub_id)]);
      if (r.receipt_key && env.RC) await env.RC.delete(r.receipt_key).catch(() => { }); return J({ ok: true });
    }
    if (!env.RC) return bad(503, 'r2', 'رفع الإيصالات مش متاح دلوقتي');
    const ct = String(req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase(), ext = RTYPES[ct]; if (!ext) return bad(415, 'type', 'ارفع صورة (JPG أو PNG أو WebP) أو PDF');
    const len = +(req.headers.get('content-length') || 0); if (len > MAXR) return bad(413, 'big', 'الإيصال أكبر من 5 ميغابايت');
    const buf = await req.arrayBuffer(); if (!buf.byteLength || buf.byteLength > MAXR) return bad(buf.byteLength ? 413 : 400, buf.byteLength ? 'big' : 'empty', buf.byteLength ? 'الإيصال أكبر من 5 ميغابايت' : 'الملف فاضي');
    const key = 'r/' + id + '/' + rid(10) + '.' + ext, txn = txt(url.searchParams.get('txn'), 60);
    await env.RC.put(key, buf, { httpMetadata: { contentType: ct } });
    await db.prepare("UPDATE payments SET receipt_key = ?, txn = ?, status = 'review' WHERE id = ?").bind(key, txn, id).run();
    if (r.receipt_key && r.receipt_key !== key) await env.RC.delete(r.receipt_key).catch(() => { });
    return J({ ok: true, status: 'review' });
  }
  return bad(404, 'path', 'مسار غير معروف');
}
