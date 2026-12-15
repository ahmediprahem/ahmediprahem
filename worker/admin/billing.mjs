// ================= اشتراكات «زنها Pro» — المرحلة 1 (2.80): كتالوج الباقات ووسائل الدفع في لوحة المالك
// الأسعار والحدود هنا «مقترحة» من docs/pricing/plan_source.html بالظبط (ديسمبر 2026)، والمالك بيعدّلها من اللوحة.
// مفيش حاجة بتظهر للأخصائيين غير لما المالك يشغّل «اظهر الأسعار» (billing_kv.visible = '1')، وهو مقفول افتراضياً.
// ممنوع هنا: أي رقم محفظة أو حساب أو رابط حقيقي (المالك بيكتبهم)، وأي مفتاح بوابة (Worker Secrets بس، واللوحة بتشوف «متظبط / لأ»).

export const BILL_MIG = [      // ترحيل مرقّم واحد، بيتطبق مرة واحدة ويتسجل في جدول mig
  'CREATE TABLE IF NOT EXISTS plan_catalog (ver INTEGER PRIMARY KEY, data TEXT NOT NULL, status TEXT NOT NULL, created INTEGER, by TEXT)',
  'CREATE TABLE IF NOT EXISTS pay_methods (id TEXT PRIMARY KEY, kind TEXT NOT NULL, enabled INTEGER DEFAULT 0, countries TEXT, label TEXT, instructions TEXT, details TEXT, ord INTEGER DEFAULT 0, fee_note TEXT, eta TEXT)',
  'CREATE TABLE IF NOT EXISTS subscriptions (id TEXT PRIMARY KEY, email TEXT NOT NULL, plan TEXT NOT NULL, months INTEGER, currency TEXT, amount INTEGER, price_ver INTEGER, status TEXT NOT NULL, starts INTEGER, ends INTEGER, created INTEGER, updated INTEGER)',
  'CREATE INDEX IF NOT EXISTS subscriptions_em ON subscriptions (email)',
  'CREATE TABLE IF NOT EXISTS payments (id TEXT PRIMARY KEY, sub_id TEXT, email TEXT NOT NULL, method TEXT, amount INTEGER, currency TEXT, ref TEXT, txn TEXT, receipt_key TEXT, status TEXT NOT NULL, note TEXT, created INTEGER, decided_by TEXT, decided_at INTEGER)',
  'CREATE INDEX IF NOT EXISTS payments_st ON payments (status, created)',
  'CREATE TABLE IF NOT EXISTS payment_events (id TEXT PRIMARY KEY, provider TEXT, type TEXT, payload TEXT, processed_at INTEGER)',
  'CREATE TABLE IF NOT EXISTS billing_kv (k TEXT PRIMARY KEY, v TEXT)'
];
export const BILL_MIG2 = [      // 2.81 المرحلة 2: علامة المؤسس ولقطة الحدود وقت الشراء، والباقة على الدفعة
  'ALTER TABLE subscriptions ADD COLUMN founder INTEGER DEFAULT 0',
  'ALTER TABLE subscriptions ADD COLUMN lim TEXT',
  'CREATE INDEX IF NOT EXISTS payments_em ON payments (email, created)'
];
export const RECEIPT_DAYS = 365;      // قرار المالك 2026-12-11: الإيصالات بتتحفظ سنة وبعدها بتتمسح
// إضافة شهور بالتقويم (UTC): 31 يناير + شهر = آخر فبراير
export function addMonths(ts, m) { const d = new Date(ts * 1000), day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + m); const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(day, last)); return Math.floor(d.getTime() / 1000); }
// بداية الاشتراك الجديد: لو عنده اشتراك مدفوع شغال بيتمد من آخره، غير كده (تجربة/منتهي/قديم) من النهارده
export function newEnd(spec, months, t) { t = t || now(); const base = spec && spec.status === 'active' && spec.exp && spec.exp > t ? spec.exp : t; return { starts: base, ends: addMonths(base, months) }; }
export const licPayload = (lic) => { try { const b = String(lic || '').split('.')[0].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4))))); } catch (e) { return null; } };
export const CURS = ['EGP', 'SAR', 'USD'], DURS = [1, 3, 6, 12], PLAN_IDS = ['free', 'basic', 'pro', 'clinic'];
export const GULF = ['SA', 'AE', 'KW', 'QA', 'BH', 'OM'];
// مميزات جدول «الفرق بين الباقات» (القيم: true | false | 'credit' = «من الرصيد»). الحدود الرقمية في limits
export const FEAT = [
  ['cap', 'السعة', [['archive', 'الأرشيف وحفظ البيانات من غير حد']]],
  ['plan', 'الخطة الغذائية', [['gen', 'توليد الخطة بالحصص والجرامات وفحص الجودة'], ['lib', 'مكتبة الأنظمة الجاهزة (1128 نظام)'], ['med', 'الملف الطبي والقياسات والتصدير'], ['aiplan', 'المخطّط الذكي ووجبات ووصفات بالذكاء الاصطناعي']]],
  ['fu', 'المتابعة وتطبيق العميل', [['zenha', 'تطبيق «زنها» للعميل: الوجبات والماء والعادات والنوم والتحديات'], ['chat', 'الشات المشفّر والرسائل الصوتية'], ['subs', 'متابعة الاشتراكات والمدفوعات والحضور وتذكير المواعيد'], ['exlib', 'مكتبة التمارين'], ['train', 'نظام التدريب الذكي']]],
  ['ai', 'الذكاء الاصطناعي', [['aitools', 'قراءة الفحوص · صورة الأدوية · صوّر المنيو · مساعد الطعام'], ['zbody', '«زنها بودي»: ورقة InBody على مجسم ثلاثي الأبعاد']]],
  ['brand', 'البراند والسوشيال', [['design', 'مكتبة القوالب ومحرر التصميم'], ['brand', 'الهوية والشعار والشهادات وقبل/بعد والكاتب الذكي وQR']]],
  ['nc', 'نيوترشن كوفي', [['books', 'كتب لحد 150 ميجا وروابط ضيوف']]],
  ['team', 'الفريق والدعم', [['team', 'لوحة المدير وتوزيع العملاء على الأخصائيين (قريباً)']]]
];
export const FEAT_KEYS = FEAT.reduce((a, g) => a.concat(g[2].map((x) => x[0])), []);
const F = (o) => FEAT_KEYS.reduce((a, k) => { a[k] = o[k] === undefined ? true : o[k]; return a; }, {});
export function defaultCatalog() {
  return {
    plans: [
      { id: 'free', name: 'بداية', tagline: 'للخريج الجديد أو اللي عايز يجرّب على عملاء قليلين.', badge: '', order: 1, visible: true, highlight: false, buy: true,
        limits: { clients: 3, seats: 1, ai: 20, coffeeHours: 0, bookMB: 0, designsPerMonth: 5 }, points: ['توليد الخطة ومكتبة الأنظمة', 'تطبيق «زنها» للعميل والشات', '20 طلب ذكي في الشهر'], support: 'مركز مساعدة',
        features: F({ aiplan: 'credit', subs: false, exlib: false, train: false, aitools: 'credit', zbody: false, brand: false, books: false, team: false }) },
      { id: 'basic', name: 'أساسي', tagline: 'للأخصائي اللي بيبني عيادته أو شغله أونلاين.', badge: '', order: 2, visible: true, highlight: false, buy: true,
        limits: { clients: 25, seats: 1, ai: 150, coffeeHours: 2, bookMB: 150, designsPerMonth: null }, points: ['متابعة الاشتراكات والحضور والمواعيد', 'مكتبة القوالب ومحرر التصميم', '150 طلب ذكي · ساعتين قهوة'], support: 'واتساب خلال يوم عمل',
        features: F({ train: false, zbody: false, brand: false, team: false }) },
      { id: 'pro', name: 'احترافي', tagline: 'للأخصائي المشغول اللي عايز نتائج أعلى ووقت أقل وبراند قوي.', badge: 'الأكثر اختياراً', order: 3, visible: true, highlight: true, buy: true,
        limits: { clients: 80, seats: 1, ai: 600, coffeeHours: 10, bookMB: 150, designsPerMonth: null }, points: ['كل أدوات الذكاء: الفحوص والأدوية والمنيو والوصفات', '«زنها بودي» لتحليل InBody', 'الإبداع والسوشيال كامل', '600 طلب ذكي · 10 ساعات قهوة'], support: 'أولوية',
        features: F({ team: false }) },
      { id: 'clinic', name: 'عيادة', tagline: 'لعيادة فيها أكتر من أخصائي.', badge: '', order: 4, visible: true, highlight: false, buy: false,      // «مميزات الفريق محتاجة تتبني الأول… تتباع بالتواصل المباشر بس»
        limits: { clients: 250, seats: 3, ai: 2000, coffeeHours: 30, bookMB: 150, designsPerMonth: null }, points: ['3 أخصائيين مشمولين', 'لوحة للمدير (قريباً)', '2,000 طلب ذكي · 30 ساعة قهوة'], support: 'مسؤول حساب وتدريب الفريق',
        features: F({}) }
    ],
    prices: {
      free: { EGP: { 1: 0, 3: 0, 6: 0, 12: 0 }, SAR: { 1: 0, 3: 0, 6: 0, 12: 0 }, USD: { 1: 0, 3: 0, 6: 0, 12: 0 } },
      basic: { EGP: { 1: 399, 3: 1139, 6: 2149, 12: 3990 }, SAR: { 1: 99, 3: 285, 6: 535, 12: 990 }, USD: { 1: 19, 3: 54, 6: 103, 12: 190 } },
      pro: { EGP: { 1: 799, 3: 2279, 6: 4299, 12: 7990 }, SAR: { 1: 199, 3: 569, 6: 1075, 12: 1990 }, USD: { 1: 39, 3: 111, 6: 211, 12: 390 } },
      clinic: { EGP: { 1: 2000, 3: 5700, 6: 10800, 12: 20000 }, SAR: { 1: 499, 3: 1425, 6: 2695, 12: 4990 }, USD: { 1: 99, 3: 282, 6: 535, 12: 990 } }
    },
    addons: [      // الدولار مش مكتوب في الملف للإضافات التلاتة الأولى، فمش معروض بالدولار لحد ما المالك يكتبه
      { id: 'clients10', name: '+10 عملاء نشطين', kind: 'monthly', on: true, prices: { EGP: 99, SAR: 25, USD: null } },
      { id: 'ai200', name: '+200 طلب ذكي', kind: 'once', on: true, prices: { EGP: 99, SAR: 25, USD: null } },
      { id: 'coffee5', name: '+5 ساعات «نيوترشن كوفي»', kind: 'once', on: true, prices: { EGP: 149, SAR: 39, USD: null } },
      { id: 'seat', name: '+أخصائي في «عيادة»', kind: 'monthly', on: true, prices: { EGP: 499, SAR: 129, USD: 25 } }
    ],
    trialDays: 14, trialPlan: 'pro', durations: [12, 6, 3, 1], founders: { on: true, limit: 100 }, vatIncluded: true,
    currencyByCountry: { EG: 'EGP', SA: 'SAR', AE: 'SAR', KW: 'SAR', QA: 'SAR', BH: 'SAR', OM: 'SAR', '*': 'USD' },
    contactWa: ''      // رقم واتساب الدعم: المالك بيكتبه
  };
}
// وسائل الدفع: كلها موجودة ومقفولة، والمالك بيكتب البيانات ويشغّل. البوابات مابتشتغلش غير لما سرّها يتظبط على الخادم
export const GATE_SECRET = { paymob: 'PAYMOB_SECRET_KEY', fawry: 'FAWRY_SECRET_KEY', stripe: 'STRIPE_SECRET_KEY', moyasar: 'MOYASAR_SECRET_KEY', tap: 'TAP_SECRET_KEY' };
export const MANUAL = ['vfcash', 'instapay', 'bank'];
const METHODS0 = [
  ['vfcash', 'vfcash', 'فودافون كاش', 'EG', 'التفعيل خلال يوم عمل', 1], ['instapay', 'instapay', 'إنستاباي', 'EG', 'التفعيل خلال يوم عمل', 2], ['bank', 'bank', 'تحويل بنكي', 'EG', 'التفعيل خلال يومين عمل', 3],
  ['paymob', 'paymob', 'كارت (Paymob)', 'EG', 'فوري', 4], ['fawry', 'fawry', 'فوري', 'EG', 'فوري', 5], ['stripe', 'stripe', 'كارت (Stripe)', '*', 'فوري', 6], ['moyasar', 'moyasar', 'مدى وكارت (Moyasar)', 'SA', 'فوري', 7], ['tap', 'tap', 'كارت (Tap)', 'AE,KW,QA,BH,OM,SA', 'فوري', 8]
];
const now = () => Math.floor(Date.now() / 1000);
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f\u007f<>]/g, ' ').trim().slice(0, n);
const int = (v, lo, hi) => { const x = Math.round(Number(v)); return isFinite(x) ? Math.max(lo, Math.min(hi, x)) : null; };
// ---- تنقية الكتالوج: أي حاجة جاية من المتصفح بتعدّي من هنا، والباقات الأربعة ثابتة الرموز
export function cleanCatalog(d) {
  const D = defaultCatalog(), o = d && typeof d === 'object' ? d : {}, inP = Array.isArray(o.plans) ? o.plans : [];
  const plans = D.plans.map((p0) => {
    const p = inP.find((x) => x && x.id === p0.id) || p0, L = p.limits || {}, Fi = p.features || {};
    const lim = {}; Object.keys(p0.limits).forEach((k) => { const v = L[k]; lim[k] = v === null || v === '' ? null : int(v, 0, 100000); if (lim[k] === null && v !== null && v !== '') lim[k] = p0.limits[k]; });
    const features = {}; FEAT_KEYS.forEach((k) => { const v = Fi[k]; features[k] = v === 'credit' ? 'credit' : v === undefined ? p0.features[k] : !!v; });
    return { id: p0.id, name: txt(p.name, 30) || p0.name, tagline: txt(p.tagline, 140), badge: txt(p.badge, 30), order: int(p.order, 0, 99) || p0.order, visible: p.visible !== false, highlight: !!p.highlight, buy: p.id === 'free' ? true : p.buy !== false,
      limits: lim, points: (Array.isArray(p.points) ? p.points : []).slice(0, 6).map((x) => txt(x, 90)).filter(Boolean), support: txt(p.support, 60), features };
  });
  const prices = {}; PLAN_IDS.forEach((id) => { prices[id] = {}; CURS.forEach((c) => { prices[id][c] = {}; DURS.forEach((m) => { const v = o.prices && o.prices[id] && o.prices[id][c] ? o.prices[id][c][m] : undefined; prices[id][c][m] = id === 'free' ? 0 : v === undefined ? D.prices[id][c][m] : (int(v, 0, 10000000) || 0); }); }); });
  const inA = Array.isArray(o.addons) ? o.addons : D.addons;
  const addons = D.addons.map((a0) => { const a = inA.find((x) => x && x.id === a0.id) || a0, pr = {}; CURS.forEach((c) => { const v = a.prices ? a.prices[c] : undefined; pr[c] = v === null || v === '' ? null : v === undefined ? a0.prices[c] : int(v, 0, 10000000); }); return { id: a0.id, name: txt(a.name, 50) || a0.name, kind: a.kind === 'once' ? 'once' : 'monthly', on: a.on !== false, prices: pr }; });
  const cbc = {}; const ci = o.currencyByCountry && typeof o.currencyByCountry === 'object' ? o.currencyByCountry : D.currencyByCountry; Object.keys(ci).slice(0, 80).forEach((k) => { if ((/^[A-Z]{2}$/.test(k) || k === '*') && CURS.indexOf(ci[k]) >= 0) cbc[k] = ci[k]; }); if (!cbc['*']) cbc['*'] = 'USD';
  const durs = (Array.isArray(o.durations) ? o.durations : D.durations).map(Number).filter((m) => DURS.indexOf(m) >= 0).filter((m, i, a) => a.indexOf(m) === i);
  const wa = txt(o.contactWa, 20).replace(/[^\d+]/g, '');
  return { plans, prices, addons, trialDays: int(o.trialDays, 0, 60) == null ? D.trialDays : int(o.trialDays, 0, 60), trialPlan: PLAN_IDS.indexOf(o.trialPlan) >= 0 ? o.trialPlan : D.trialPlan, durations: durs.length ? durs : D.durations,
    founders: { on: !!(o.founders && o.founders.on), limit: int(o.founders && o.founders.limit, 0, 100000) || 100 }, vatIncluded: o.vatIncluded !== false, currencyByCountry: cbc, contactWa: /^\+?\d{8,15}$/.test(wa) ? wa : '' };
}
// فرق بسيط بين نسختين (للسجل والتأكيد قبل النشر): أسعار وحدود ومميزات وإعدادات
export function catDiff(a, b) {
  const out = [], A = cleanCatalog(a), B = cleanCatalog(b), nm = (id) => (B.plans.find((p) => p.id === id) || {}).name || id;
  PLAN_IDS.forEach((id) => CURS.forEach((c) => DURS.forEach((m) => { const x = A.prices[id][c][m], y = B.prices[id][c][m]; if (x !== y) out.push({ k: 'price', t: nm(id) + ' · ' + c + ' · ' + m + ' شهر: ' + x + ' ← ' + y }); })));
  A.plans.forEach((p) => { const q = B.plans.find((z) => z.id === p.id); Object.keys(p.limits).forEach((k) => { if (p.limits[k] !== q.limits[k]) out.push({ k: 'limit', t: q.name + ' · ' + k + ': ' + (p.limits[k] == null ? '∞' : p.limits[k]) + ' ← ' + (q.limits[k] == null ? '∞' : q.limits[k]) }); });
    FEAT_KEYS.forEach((k) => { if (p.features[k] !== q.features[k]) out.push({ k: 'feat', t: q.name + ' · ' + k + ': ' + p.features[k] + ' ← ' + q.features[k] }); });
    ['name', 'tagline', 'badge', 'order', 'visible', 'highlight', 'buy', 'support'].forEach((k) => { if (p[k] !== q[k]) out.push({ k: 'plan', t: q.name + ' · ' + k }); }); if (JSON.stringify(p.points) !== JSON.stringify(q.points)) out.push({ k: 'plan', t: q.name + ' · المميزات الأربعة' }); });
  A.addons.forEach((x) => { const y = B.addons.find((z) => z.id === x.id); if (JSON.stringify(x) !== JSON.stringify(y)) out.push({ k: 'addon', t: y.name }); });
  ['trialDays', 'trialPlan', 'vatIncluded', 'contactWa'].forEach((k) => { if (A[k] !== B[k]) out.push({ k: 'cfg', t: k + ': ' + A[k] + ' ← ' + B[k] }); });
  if (JSON.stringify(A.durations) !== JSON.stringify(B.durations)) out.push({ k: 'cfg', t: 'المدد المعروضة' }); if (JSON.stringify(A.founders) !== JSON.stringify(B.founders)) out.push({ k: 'cfg', t: 'عرض المؤسسين' }); if (JSON.stringify(A.currencyByCountry) !== JSON.stringify(B.currencyByCountry)) out.push({ k: 'cfg', t: 'العملة حسب البلد' });
  return out;
}
// ---- الترحيل: مرة واحدة، ويتسجل في mig (ونسخة الكتالوج الأولى live، والإظهار مقفول)
// 3.10 العروض الخاصة: مناسبة (اليوم الوطني مثلاً) بخصم ٪ لمدة محددة، على بلاد وباقات ومدد يختارها المالك. بتتحفظ في billing_kv.offers
// وخادم الأخصائيين بيطبّقها هو على الأسعار المعروضة وعلى طلب الدفع. الأسعار الأصلية في الكتالوج مابتتغيّرش.
export function cleanOffers(L) {
  const T = (v, n) => String(v == null ? '' : v).replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, n), I = (v) => Math.floor(+v || 0);
  return (Array.isArray(L) ? L : []).slice(0, 20).map((o) => {
    o = o || {}; const from = I(o.from), to = I(o.to), pct = I(o.pct);
    let cs = (Array.isArray(o.countries) ? o.countries : []).map((c) => String(c || '').trim().toUpperCase()).filter((c) => c === '*' || /^[A-Z]{2}$/.test(c)); if (cs.indexOf('*') >= 0) cs = ['*'];
    return { id: /^o_[a-z0-9]{6,16}$/.test(o.id) ? o.id : 'o_' + Math.random().toString(36).slice(2, 12), name: T(o.name, 60), text: T(o.text, 140), pct, from, to, countries: Array.from(new Set(cs)).slice(0, 30),
      plans: (Array.isArray(o.plans) ? o.plans : []).filter((x) => PLAN_IDS.indexOf(x) >= 0 && x !== 'free'), durs: (Array.isArray(o.durs) ? o.durs : []).map(Number).filter((x) => DURS.indexOf(x) >= 0), on: !!o.on };
  });
}
export function offerErr(o) {
  if (!o.name) return 'اكتب اسم العرض'; if (!(o.pct >= 1 && o.pct <= 90)) return 'الخصم لازم يكون من 1٪ لـ 90٪ (' + o.name + ')';
  if (!(o.from > 1.7e9 && o.to > o.from)) return 'تاريخ النهاية لازم يكون بعد البداية (' + o.name + ')'; if (o.to - o.from > 120 * 86400) return 'أقصى مدة للعرض 120 يوم (' + o.name + ')';
  if (!o.countries.length) return 'اختار بلد واحد على الأقل (' + o.name + ')'; return '';
}
export async function billInit(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS mig (id INTEGER PRIMARY KEY, name TEXT, ts INTEGER)').run();
  const done = await db.prepare('SELECT id FROM mig WHERE id = 1').first(); if (done) return billInit2(db);
  for (const q of BILL_MIG) await db.prepare(q).run();
  if (!(await db.prepare('SELECT ver FROM plan_catalog LIMIT 1').first())) await db.prepare("INSERT INTO plan_catalog (ver, data, status, created, by) VALUES (1, ?, 'live', ?, 'system')").bind(JSON.stringify(defaultCatalog()), now()).run();
  for (const m of METHODS0) await db.prepare('INSERT OR IGNORE INTO pay_methods (id, kind, enabled, countries, label, instructions, details, ord, fee_note, eta) VALUES (?, ?, 0, ?, ?, \'\', \'{}\', ?, \'\', ?)').bind(m[0], m[1], m[3], m[2], m[5], m[4]).run();
  await db.prepare("INSERT OR IGNORE INTO billing_kv (k, v) VALUES ('visible', '0'), ('preview', '[]')").run();
  await db.prepare("INSERT INTO mig (id, name, ts) VALUES (1, 'billing_v1', ?)").bind(now()).run();
  await billInit2(db);
  return true;
}
async function billInit2(db) {
  if (await db.prepare('SELECT id FROM mig WHERE id = 2').first()) return false;
  for (const q of BILL_MIG2) { try { await db.prepare(q).run(); } catch (e) { if (!/duplicate column/i.test(String(e && e.message))) throw e; } }
  await db.prepare("INSERT INTO mig (id, name, ts) VALUES (2, 'billing_v2', ?)").bind(now()).run(); return true;
}
// حذف الإيصالات الأقدم من سنة (من الـCron اليومي للإدارة). الدفعة نفسها بتفضل في السجل من غير الصورة
export async function billSweep(db, env) {
  if (!env.RC) return 0; try { await billInit(db); } catch (e) { return 0; }
  const old = (await db.prepare("SELECT id, receipt_key FROM payments WHERE receipt_key IS NOT NULL AND receipt_key != '' AND created < ? LIMIT 200").bind(now() - RECEIPT_DAYS * 86400).all()).results || [];
  for (const r of old) { await env.RC.delete(r.receipt_key).catch(() => { }); await db.prepare("UPDATE payments SET receipt_key = '' WHERE id = ?").bind(r.id).run(); }
  return old.length;
}
const DET_KEYS = { vfcash: ['wallet', 'name'], instapay: ['addr', 'link', 'name'], bank: ['bank', 'acct', 'iban', 'swift', 'name'] };
export function methodOut(r, env) {
  let det = {}; try { det = JSON.parse(r.details || '{}') || {}; } catch (e) { det = {}; }
  const gate = !!GATE_SECRET[r.kind];
  return { id: r.id, kind: r.kind, enabled: !!r.enabled, countries: String(r.countries || '').split(',').filter(Boolean), label: r.label || '', instructions: r.instructions || '', details: gate ? {} : det, order: r.ord || 0, fee_note: r.fee_note || '', eta: r.eta || '',
    gate, secret: gate ? GATE_SECRET[r.kind] : '', configured: gate ? !!(env && env[GATE_SECRET[r.kind]]) : null };
}
const cleanDetails = (kind, d) => { const o = {}; (DET_KEYS[kind] || []).forEach((k) => { let v = txt(d && d[k], k === 'link' ? 200 : 80); if (k === 'link' && v && !/^https:\/\/[^\s]+$/i.test(v)) v = ''; if (v) o[k] = v; }); return o; };
const methodReady = (m) => m.gate ? m.configured : (m.kind === 'vfcash' ? !!m.details.wallet : m.kind === 'instapay' ? !!(m.details.addr || m.details.link) : m.kind === 'bank' ? !!(m.details.acct || m.details.iban) : false);
// ---- مسارات الإدارة (/api/billing/*) — صلاحية billing (المالك والمدير عندهم كل الصلاحيات)
export async function billingApi(ctx) {
  const { db, env, me, p, method, J, url, json, err, audit, can } = ctx;
  if (!can(me, 'billing')) return err(403, 'perm', 'لا تملك صلاحية «الاشتراكات والفوترة»');
  await billInit(db);
  const kv = async (k) => { const r = await db.prepare('SELECT v FROM billing_kv WHERE k = ?').bind(k).first(); return r ? r.v : null; };
  const setKv = (k, v) => db.prepare('INSERT INTO billing_kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, v).run();
  const live = () => db.prepare("SELECT ver, data, created, by FROM plan_catalog WHERE status = 'live' ORDER BY ver DESC LIMIT 1").first();
  const draft = () => db.prepare("SELECT ver, data, created, by FROM plan_catalog WHERE status = 'draft' ORDER BY ver DESC LIMIT 1").first();
  const out = (r) => r ? { ver: r.ver, data: cleanCatalog(JSON.parse(r.data)), created: r.created, by: r.by } : null;
  if (p === '/api/billing/catalog' && method === 'GET') {
    const L = await live(), D = await draft(), vers = (await db.prepare('SELECT ver, status, created, by FROM plan_catalog ORDER BY ver DESC LIMIT 30').all()).results || [];
    let prev = []; try { prev = JSON.parse((await kv('preview')) || '[]'); } catch (e) { prev = []; }
    return json({ ok: true, live: out(L), draft: out(D), diff: D && L ? catDiff(JSON.parse(L.data), JSON.parse(D.data)) : [], visible: (await kv('visible')) === '1', preview: prev, versions: vers, feat: FEAT, curs: CURS, durs: DURS, defaults: defaultCatalog() });
  }
  if (p === '/api/billing/catalog' && method === 'PUT') {
    const data = cleanCatalog(J.data), s = JSON.stringify(data); if (s.length > 200000) return err(413, 'big', 'الكتالوج أكبر من المسموح');
    const D = await draft(), L = await live();
    if (D) await db.prepare('UPDATE plan_catalog SET data = ?, created = ?, by = ? WHERE ver = ?').bind(s, now(), me.email, D.ver).run();
    else { const mx = await db.prepare('SELECT MAX(ver) AS v FROM plan_catalog').first(); await db.prepare("INSERT INTO plan_catalog (ver, data, status, created, by) VALUES (?, ?, 'draft', ?, ?)").bind((mx && mx.v || 0) + 1, s, now(), me.email).run(); }
    const diff = L ? catDiff(JSON.parse(L.data), data) : [];
    if (J.note !== 'auto' || !D) await audit(db, me.email, 'billing.draft', diff.length + ' تعديل: ' + diff.slice(0, 6).map((x) => x.t).join(' · '));
    return json({ ok: true, diff, data });
  }
  if (p === '/api/billing/catalog' && method === 'DELETE') { const D = await draft(); if (D) { await db.prepare('DELETE FROM plan_catalog WHERE ver = ?').bind(D.ver).run(); await audit(db, me.email, 'billing.draft.discard', 'v' + D.ver); } return json({ ok: true }); }
  if (p === '/api/billing/catalog/publish' && method === 'POST') {
    const D = await draft(), L = await live(); if (!D) return err(400, 'nodraft', 'مفيش تعديلات تتنشر');
    const diff = L ? catDiff(JSON.parse(L.data), JSON.parse(D.data)) : []; if (L && !diff.length) return err(400, 'same', 'المسودة زي المنشور بالظبط');
    await db.batch([db.prepare("UPDATE plan_catalog SET status = 'old' WHERE status = 'live'"), db.prepare("UPDATE plan_catalog SET status = 'live', created = ?, by = ? WHERE ver = ?").bind(now(), me.email, D.ver)]);
    await audit(db, me.email, 'billing.publish', 'v' + D.ver + ' — ' + diff.length + ' تعديل: ' + diff.slice(0, 8).map((x) => x.t).join(' · '));
    return json({ ok: true, ver: D.ver, diff });
  }
  if (p === '/api/billing/catalog/restore' && method === 'POST') {
    const r = await db.prepare('SELECT data FROM plan_catalog WHERE ver = ?').bind(int(J.ver, 1, 1e9) || 0).first(); if (!r) return err(404, 'none', 'النسخة مش موجودة');
    const D = await draft(); if (D) await db.prepare('UPDATE plan_catalog SET data = ?, created = ?, by = ? WHERE ver = ?').bind(r.data, now(), me.email, D.ver).run();
    else { const mx = await db.prepare('SELECT MAX(ver) AS v FROM plan_catalog').first(); await db.prepare("INSERT INTO plan_catalog (ver, data, status, created, by) VALUES (?, ?, 'draft', ?, ?)").bind((mx && mx.v || 0) + 1, r.data, now(), me.email).run(); }
    await audit(db, me.email, 'billing.restore', 'v' + J.ver + ' كمسودة'); return json({ ok: true });
  }
  if (p === '/api/billing/catalog/diff' && method === 'GET') {      // «قارن»: الفرق بين نسختين
    const ga = await db.prepare('SELECT data FROM plan_catalog WHERE ver = ?').bind(int(url.searchParams.get('a'), 1, 1e9) || 0).first(), gb = await db.prepare('SELECT data FROM plan_catalog WHERE ver = ?').bind(int(url.searchParams.get('b'), 1, 1e9) || 0).first();
    if (!ga || !gb) return err(404, 'none', 'النسخة مش موجودة'); return json({ ok: true, diff: catDiff(JSON.parse(ga.data), JSON.parse(gb.data)) });
  }
  if (p === '/api/billing/visible' && method === 'POST') {
    const on = !!J.on; await setKv('visible', on ? '1' : '0'); await audit(db, me.email, 'billing.visible', on ? 'الأسعار ظاهرة للأخصائيين' : 'الأسعار مخفية'); return json({ ok: true, visible: on });
  }
  if (p === '/api/billing/preview' && method === 'POST') {      // بريد اللي يشوفوا الصفحة قبل الإظهار (تجربة المالك)
    const L = (Array.isArray(J.emails) ? J.emails : []).map((e) => String(e || '').trim().toLowerCase()).filter((e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/.test(e)).slice(0, 10);
    await setKv('preview', JSON.stringify(L)); await audit(db, me.email, 'billing.preview', L.length + ' بريد'); return json({ ok: true, preview: L });
  }
  if (p === '/api/billing/offers' && method === 'GET') { let L = []; try { L = JSON.parse((await kv('offers')) || '[]'); } catch (e) { L = []; } return json({ ok: true, offers: cleanOffers(L), now: now() }); }
  if (p === '/api/billing/offers' && method === 'PUT') {
    const L = cleanOffers(J.offers); for (const o of L) { const e = offerErr(o); if (e) return err(400, 'offer', e); }
    let old = []; try { old = JSON.parse((await kv('offers')) || '[]'); } catch (e) { old = []; }
    await setKv('offers', JSON.stringify(L)); const ids = old.map((o) => o.id);
    const t = L.map((o) => (ids.indexOf(o.id) < 0 ? 'جديد: ' : '') + o.name + ' ' + o.pct + '٪ ' + (o.on ? 'مفعّل' : 'موقوف')).concat(old.filter((o) => !L.some((x) => x.id === o.id)).map((o) => 'اتمسح: ' + o.name));
    await audit(db, me.email, 'billing.offers', t.slice(0, 8).join(' · ') || 'مفيش عروض'); return json({ ok: true, offers: L });
  }
  if (p === '/api/billing/methods' && method === 'GET') {
    const rows = ((await db.prepare('SELECT * FROM pay_methods ORDER BY ord, id').all()).results || []).map((r) => { const m = methodOut(r, env); m.ready = methodReady(m); return m; });
    const L = await live(), cbc = L ? cleanCatalog(JSON.parse(L.data)).currencyByCountry : defaultCatalog().currencyByCountry;
    const ctry = Object.keys(cbc).filter((k) => k !== '*'), noPay = ctry.filter((c) => !rows.some((m) => m.enabled && (m.countries.indexOf(c) >= 0 || m.countries.indexOf('*') >= 0)));
    return json({ ok: true, methods: rows, countries: ctry, noPay });
  }
  if (p === '/api/billing/methods' && method === 'PUT') {
    const L = Array.isArray(J.methods) ? J.methods.slice(0, 20) : []; let n = 0;
    for (const m of L) {
      const r = await db.prepare('SELECT * FROM pay_methods WHERE id = ?').bind(String(m && m.id || '')).first(); if (!r) continue;
      const ctr = (Array.isArray(m.countries) ? m.countries : []).map((c) => String(c).toUpperCase()).filter((c) => /^[A-Z]{2}$/.test(c) || c === '*').slice(0, 30).join(',');
      const det = GATE_SECRET[r.kind] ? '{}' : JSON.stringify(cleanDetails(r.kind, m.details));
      await db.prepare('UPDATE pay_methods SET label = ?, instructions = ?, details = ?, countries = ?, ord = ?, fee_note = ?, eta = ? WHERE id = ?').bind(txt(m.label, 40) || r.label, txt(m.instructions, 600), det, ctr || r.countries, int(m.order, 0, 99) || 0, txt(m.fee_note, 80), txt(m.eta, 60), r.id).run();
      if (det !== (r.details || '{}') || txt(m.instructions, 600) !== (r.instructions || '')) n++;
      const after = methodOut(Object.assign({}, r, { details: det }), env); if (r.enabled && !methodReady(after)) await db.prepare('UPDATE pay_methods SET enabled = 0 WHERE id = ?').bind(r.id).run();
    }
    await audit(db, me.email, 'billing.methods', L.length + ' وسيلة اتحفظت (' + n + ' فيها تغيير في البيانات)'); return json({ ok: true });
  }
  const tm = /^\/api\/billing\/methods\/([a-z]{2,12})\/toggle$/.exec(p);
  if (tm && method === 'POST') {
    const r = await db.prepare('SELECT * FROM pay_methods WHERE id = ?').bind(tm[1]).first(); if (!r) return err(404, 'none', 'الوسيلة مش موجودة');
    const m = methodOut(r, env), on = !!J.on;
    if (on && !methodReady(m)) return err(400, m.gate ? 'secret' : 'details', m.gate ? 'المفتاح مش متظبط على الخادم (' + m.secret + ')' : 'اكتب بيانات الوسيلة الأول (رقم المحفظة أو العنوان أو الحساب)');
    await db.prepare('UPDATE pay_methods SET enabled = ? WHERE id = ?').bind(on ? 1 : 0, r.id).run(); await audit(db, me.email, 'billing.method.' + (on ? 'on' : 'off'), r.label); return json({ ok: true, enabled: on });
  }
  // ---- 2.81 «المدفوعات»: طابور الدفع اليدوي، والموافقة بتسجّل رخصة جديدة متوقّعة في متصفح المالك (pl + lim جوه الرخصة)
  if (p === '/api/billing/payments' && method === 'GET') {
    const st = url.searchParams.get('st') || 'review', w = st === 'all' ? "p.status != 'await'" : st === 'done' ? "p.status IN ('approved', 'rejected', 'cancelled')" : "p.status = 'review'";
    const rows = (await db.prepare('SELECT p.*, s.plan, s.months, s.price_ver, s.founder, s.lim, s.starts, s.ends, sp.name AS sp_name, sp.exp AS sp_exp, sp.status AS sp_status FROM payments p LEFT JOIN subscriptions s ON s.id = p.sub_id LEFT JOIN specialists sp ON sp.email = p.email WHERE ' + w + ' ORDER BY p.created DESC LIMIT 200').all()).results || [];
    const cnt = await db.prepare("SELECT COUNT(*) AS n FROM payments WHERE status = 'review'").first(), t = now();
    const ml = {}; ((await db.prepare('SELECT id, label FROM pay_methods').all()).results || []).forEach((m) => { ml[m.id] = m.label; });
    return json({ ok: true, review: cnt ? cnt.n : 0, payments: rows.map((r) => { let lim = null; try { lim = JSON.parse(r.lim || 'null'); } catch (e) { lim = null; } const ne = r.status === 'review' ? newEnd({ status: r.sp_status, exp: r.sp_exp }, r.months || 1, t) : { starts: r.starts, ends: r.ends };
      return { id: r.id, email: r.email, name: r.sp_name || '', method: r.method, methodLabel: ml[r.method] || r.method, amount: r.amount, currency: r.currency, txn: r.txn || '', note: r.note || '', status: r.status, created: r.created, decided_by: r.decided_by || '', decided_at: r.decided_at || 0,
        receipt: !!r.receipt_key, plan: r.plan, months: r.months, ver: r.price_ver, founder: !!r.founder, lim, specExp: r.sp_exp || 0, specStatus: r.sp_status || '', starts: ne.starts, ends: ne.ends }; }) });
  }
  const pm = /^\/api\/billing\/payments\/([A-Za-z0-9_-]{8,40})(?:\/(receipt|approve|reject))?$/.exec(p);
  if (pm) {
    const r = await db.prepare('SELECT p.*, s.plan, s.months, s.lim, s.founder FROM payments p LEFT JOIN subscriptions s ON s.id = p.sub_id WHERE p.id = ?').bind(pm[1]).first(); if (!r) return err(404, 'none', 'الدفعة مش موجودة');
    if (pm[2] === 'receipt' && method === 'GET') {
      if (!r.receipt_key || !env.RC) return err(404, 'none', 'مفيش إيصال (أو اتمسح بعد سنة)'); const o = await env.RC.get(r.receipt_key); if (!o) return err(404, 'none', 'الإيصال مش موجود');
      return new Response(o.body, { headers: { 'content-type': (o.httpMetadata && o.httpMetadata.contentType) || 'application/octet-stream', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'" } });
    }
    if (pm[2] === 'reject' && method === 'POST') {
      if (r.status !== 'review' && r.status !== 'await') return err(409, 'state', 'الدفعة دي اتحسمت قبل كده');
      const note = txt(J.note, 300) || 'الإيصال مش واضح أو المبلغ مش مطابق';
      await db.batch([db.prepare("UPDATE payments SET status = 'rejected', note = ?, decided_by = ?, decided_at = ? WHERE id = ?").bind(note, me.email, now(), r.id), db.prepare("UPDATE subscriptions SET status = 'void', updated = ? WHERE id = ?").bind(now(), r.sub_id)]);
      await audit(db, me.email, 'billing.pay.reject', r.email + ' — ' + r.amount + ' ' + r.currency + ' — ' + note); return json({ ok: true });
    }
    if (pm[2] === 'approve' && method === 'POST') {
      if (r.status !== 'review') return err(409, 'state', r.status === 'approved' ? 'الدفعة دي اتوافق عليها قبل كده' : 'الدفعة مش في انتظار المراجعة');
      const sp = await db.prepare('SELECT email, name, exp, status FROM specialists WHERE email = ?').bind(r.email).first(); if (!sp) return err(404, 'nosp', 'الأخصائي مش موجود في «الأخصائيين»');
      const ne = newEnd(sp, r.months || 1), pl = licPayload(J.lic); let lim = null; try { lim = JSON.parse(r.lim || 'null'); } catch (e) { lim = null; }
      // لو البداية «دلوقتي» (مش تمديد لاشتراك شغّال) النهاية بتتحسب في اللوحة قبل الموافقة بشوية، فنسمح بفرق ساعة ونعتمد تاريخ الرخصة الموقّعة
      const fromNow = ne.starts >= now() - 5; if (pl && fromNow && typeof pl.exp === 'number' && Math.abs(pl.exp - ne.ends) <= 3600) { ne.starts += pl.exp - ne.ends; ne.ends = pl.exp; }
      if (!pl || pl.t !== 'em' || String(pl.em || '').toLowerCase() !== r.email || pl.exp !== ne.ends || pl.pl !== r.plan || JSON.stringify(pl.lim || null) !== JSON.stringify(lim)) return err(400, 'lic', 'الرخصة مش مطابقة للدفعة (حدّث الصفحة وجرّب تاني)');
      await db.batch([
        db.prepare("UPDATE payments SET status = 'approved', decided_by = ?, decided_at = ? WHERE id = ? AND status = 'review'").bind(me.email, now(), r.id),
        db.prepare("UPDATE subscriptions SET status = 'active', starts = ?, ends = ?, updated = ? WHERE id = ?").bind(ne.starts, ne.ends, now(), r.sub_id),
        db.prepare("UPDATE subscriptions SET status = 'replaced', updated = ? WHERE email = ? AND status = 'active' AND id != ?").bind(now(), r.email, r.sub_id),
        db.prepare("UPDATE specialists SET exp = ?, status = 'active', lic = ?, updated = ?, updated_by = ? WHERE email = ?").bind(ne.ends, String(J.lic).slice(0, 4000), now(), me.email, r.email)
      ]);
      await audit(db, me.email, 'billing.pay.approve', r.email + ' — ' + r.plan + ' ' + r.months + ' شهر — ' + r.amount + ' ' + r.currency + (r.founder ? ' — مؤسس' : '') + ' — حتى ' + new Date(ne.ends * 1000).toISOString().slice(0, 10));
      return json({ ok: true, ends: ne.ends });
    }
    return err(405, 'method', 'طريقة غير مسموحة');
  }
  return err(404, 'path', 'مسار غير معروف');
}
