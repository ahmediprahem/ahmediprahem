// ================= «زنها»: ربط «زنها Pro» بتطبيق العميل عبر المحطة الوسيطة (يُدمج داخل app.js عند /*HXUI*/)
// الأخصائي يدعو العميل برابط (واتساب) ← العميل يسجّل بياناته في «زنها» ← تصل هنا «طلب عميل» فيعتمده الأخصائي كعميل جديد
// ← تُرسل الخطة إلى جوال العميل ← تعود المتابعة اليومية والوزن والتفضيلات والمحادثة إلى ملف العميل هنا.
// كل ما يمر بالمحطة مشفّر من طرف إلى طرف (HXC: ECDH + AES-GCM) وكل طلب موقَّع؛ ورمز الدعوة سرّ مشترك داخل كل رسالة فلا تستطيع المحطة انتحال أي طرف.
// التخزين: meta.hx (هوية هذا الجهاز ومفاتيحه الخاصة، الدعوات، الطلبات) مشفّر مثل باقي البيانات؛ وبيانات «زنها» لكل عميل في c.hx (تدخل النسخة الاحتياطية).
var HX = { st: null, loaded: false, busy: false, err: '', form: false, last: null, timer: 0, every: 60000 }, HXC0 = window.HXC;
var HX_DAYS = [[1, 'يوم واحد'], [3, '3 أيام'], [7, 'أسبوع'], [14, 'أسبوعان'], [30, 'شهر']];
function hxDef() { return eff().hx || {}; }
function hxOn() { return !!(HX.st && HX.st.reg && HX.st.ident); }
function hxRelay() { return String((HX.st && HX.st.relay) || hxDef().relay || '').trim().replace(/\/+$/, ''); }
function hxUrlOk(u) { return /^https:\/\/[^\s/?#]+(\/[^\s?#]*)?$/i.test(u) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/[^\s?#]*)?$/i.test(u); }
function hxLoad() {
  return tx('meta', 'readonly', function (s) { return s.get('hx'); }).then(function (r) { return r ? decRec('meta', r) : null; }).then(function (r) {
    HX.st = Object.assign({ key: 'hx', relay: '', name: '', cc: '966', after: 0, inv: {}, reqs: {} }, r || {}); HX.loaded = true; hxTimer();
  }).catch(function () { HX.st = { key: 'hx', relay: '', name: '', cc: '966', after: 0, inv: {}, reqs: {} }; HX.loaded = true; });
}
function hxSave() { saveQ = saveQ.then(function () { return dbPut('meta', HX.st); }).catch(function () { }); return saveQ; }
function hxTimer() { clearInterval(HX.timer); if (hxOn()) { HX.timer = setInterval(function () { if (document.visibilityState !== 'hidden') hxPoll(); }, HX.every); setTimeout(hxPoll, 400); hxPushSetup(false); } }
// ---------- إشعارات المتصفح للأخصائي (موقع «زنها Pro» على الإنترنت فقط؛ عامل الخدمة sw.js يأتي مع «تصدير موقع للنشر»)
var HXP = { reg: null, err: 0 };
function hxPushOk() { return (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !(window.HNative && HNative.isNative()); }
function hxPushState() { if (!hxPushOk()) return 'na'; if (Notification.permission === 'denied') return 'denied'; return Notification.permission === 'granted' && HX.st && HX.st.pushEp ? 'on' : 'off'; }
function hxSw() {
  if (!HXP.reg) { HXP.reg = navigator.serviceWorker.register('sw.js').catch(function () { return null; }); navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.t === 'hxpush') hxPoll(); }); }
  return HXP.reg;
}
function hxPushSetup(ask) {
  if (!hxOn() || !hxPushOk()) return Promise.resolve(hxPushState());
  var reg; HXP.err = 0;
  return (Notification.permission === 'default' && ask ? Notification.requestPermission() : Promise.resolve(Notification.permission)).then(function (perm) {
    if (perm !== 'granted') return null;
    return hxSw().then(function (r) { if (!r) throw new Error('sw'); reg = r; return navigator.serviceWorker.ready; }).then(function () { return reg.pushManager.getSubscription(); }).then(function (sub) {
      return sub || hxFetch('GET', '/v1/push/key').then(function (k) { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: HXC0.unb64u(k.key) }); });
    }).then(function (sub) {
      if (sub.endpoint === HX.st.pushEp && HX.st.pushAt && Date.now() - HX.st.pushAt < 7 * 86400000) return;
      return hxFetch('POST', '/v1/push/sub', { ep: sub.endpoint }, true).then(function () { HX.st.pushEp = sub.endpoint; HX.st.pushAt = Date.now(); return hxSave(); });
    });
  }).catch(function () { HXP.err = 1; }).then(function () { return hxPushState(); });
}
function hxNotifRow(compact) {
  var st = hxPushState();
  if (st === 'on') return compact ? '' : '<p class="small">🔔 إشعارات المتصفح مفعّلة: يصلك طلب العميل الجديد ورسائله حتى وموقع «زنها Pro» مغلق.</p>';
  if (st === 'na') return compact ? '' : '<p class="small">🔔 إشعارات المتصفح تعمل من موقع «زنها Pro» على الإنترنت (https) فقط، لا من ملف على الجهاز.</p>';
  if (st === 'denied') return '<div class="warn">🔕 إشعارات «زنها Pro» محظورة في هذا المتصفح. فعّلها من إعدادات الموقع ← الإشعارات ← السماح.</div>';
  return '<div class="warn hxnotif">🔔 فعّل إشعارات المتصفح ليصلك طلب العميل الجديد ورسائله حتى والموقع مغلق.' + (HXP.err ? ' (تعذّر التفعيل؛ تأكد أن الموقع صُدّر من الإصدار 0.27 أو أحدث)' : '') + ' <button class="sm" data-a="hxNotif">تفعيل الإشعارات</button></div>';
}
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && hxOn() && (!HX.last || Date.now() - HX.last > 20000)) hxPoll(); });
function hxFetch(method, path, obj, signed) {
  var base = hxRelay(); if (!hxUrlOk(base)) return Promise.reject(new Error('اكتب عنوان المحطة (https://…) في الإعدادات ← زنها'));
  var body = obj === undefined ? '' : JSON.stringify(obj), h = { 'content-type': 'application/json' };
  return (signed ? HXC0.signReq(HX.st.ident, method, path, body).then(function (a) { h.authorization = a; }) : Promise.resolve()).then(function () {
    return fetch(base + path, { method: method, headers: h, body: method === 'POST' ? body : undefined, cache: 'no-store' });
  }).catch(function () { throw new Error('تعذّر الاتصال بالمحطة — تحقق من الإنترنت والعنوان'); }).then(function (r) {
    return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error((j.error || ('خطأ من المحطة (' + r.status + ')')) + (j.code === 'clock' ? ' — اضبط تاريخ ووقت الجهاز تلقائياً' : '')); e.code = j.code; e.status = r.status; throw e; } return j; });
  });
}
// ---------- الهوية والتسجيل
function hxAuto() {            // ربط تلقائي: إن حمل التصدير عنوان المحطة ومفتاحها (إعدادات المدير) يُربط الجهاز بلا خطوات
  var d = hxDef(), r = String(d.relay || '').trim().replace(/\/+$/, ''); if (hxOn() || HX.autoTried || HX.loaded !== true || !hxUrlOk(r)) return null; HX.autoTried = 1;
  return Promise.resolve(CFG.aiToken ? CFG.aiToken() : null).then(function (lic) { return hxRegister(r, d.regKey || '', String(HX.st.name || BR().specialist || firstName() || 'الأخصائي').slice(0, 60), lic || ''); }).then(function () { main(); hxRail(); toast('✓ رُبط جهازك بمحطة «زنها» تلقائياً'); }).catch(function (e) { HX.err = (e && e.message) || 'تعذّر الربط التلقائي'; });
}
if (window.DPApp) window.DPApp.HXA = { auto: hxAuto, pub: function () { return hxPub(); }, st: function () { return HX; }, on: function () { return hxOn(); }, snapG: function (c) { return hxSnapG(c); } };
function hxRegister(relay, regKey, name, lic) {
  HX.st.relay = relay; HX.st.name = name;
  return (HX.st.ident ? Promise.resolve(HX.st.ident) : HXC0.genIdentity()).then(function (id) {
    HX.st.ident = id; return hxFetch('POST', '/v1/register', { sigPub: id.sigPub, encPub: id.encPub, name: name, regKey: regKey || '', lic: lic || '' }, true);
  }).then(function (j) { HX.st.reg = 1; HX.st.did = j.id; return hxSave(); }).then(hxTimer);
}
// ---------- قوائم النظام التي يختار منها العميل (تُرفق بالدعوة؛ بيانات عامة لا بيانات شخصية)
function hxForm(sys) { return HForms.normalize(((eff().forms || {})[sys]), sys); }   // الاستبيان المعتمد (إعدادات «الاستبيانات»)
function hxCat(sys, path, form) {      // 2.88 form: استبيان معدّل لهذه الدعوة فقط (من «أسئلة الدعوة»)
  var b = BR();
  if (sys === 'g') {                                                 // نظام الجرامات: أغذيته وفئاتها، والمراحل وأنواع الأيام
    var AD = window.ATHLETE, fc = [], fi = {}; AD.foods.forEach(function (f) { if (fi[f.g] === undefined) { fi[f.g] = fc.length; fc.push(f.g); } });
    return { v: 1, sys: 'g', dname: HX.st.name, clinic: b.clinic || '', days: D.days, form: form ? HForms.normalize(form, 'g') : hxForm('g'), fcats: fc, foods: AD.foods.filter(function (f) { return !f.hidden; }).map(function (f) { return [f.n, fi[f.g]]; }),
      phases: AD.phases.map(function (x) { return x.n; }), dayTypes: AD.dayTypes.map(function (x) { return x.n; }), conditions: D.conditions.slice(), allergens: D.allergens.map(function (a) { return a.label; }) };
  }
  var tl = path === 'tailor';
  return {
    v: 1, sys: 'ex', path: tl ? 'tailor' : 'custom', form: HForms.exSpec(form || (eff().forms || {}).ex), dname: HX.st.name, clinic: b.clinic || '', groups: D.groups, days: D.days,      // 1.04: الاستبيان الموحّد للجميع (+ أسئلة الأخصائي المضافة)
    bank: D.bank.filter(function (x) { return x.on; }).map(function (x) { return [x.n, x.m, ((x.ing || [])[0] || {}).n || '']; }),
    foods: D.foods.filter(function (f) { return f.on !== 0; }).map(function (f) { var m = E.fmeta(f); return [f.n, f.g, (f.m || []).join(''), m.r, m.cz, m.x ? 1 : 0, f.dn || '']; }),      // التفصيل: وجبات الصنف ودوره ومطبخه لاختيار أكلات كل وجبة
    conditions: D.conditions.slice(), allergens: D.allergens.map(function (a) { return a.label; }),      // كل الحالات (قواعدها الجديدة تعمل مع v2)
    activity: D.settings.activity.map(function (a) { return a[0]; }), goals: D.settings.goals.map(function (g) { return g[0]; })
  };
}
function hxPhone(p) { p = String(p || '').replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; }).replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x6F0; }).replace(/[^\d+]/g, ''); if (!p) return ''; if (p.charAt(0) === '+') return p.slice(1); if (p.slice(0, 2) === '00') return p.slice(2); var cc = String(HX.st.cc || '966').replace(/\D/g, ''); return p.charAt(0) === '0' ? cc + p.slice(1) : (p.indexOf(cc) === 0 ? p : cc + p); }
// 2.39 عنوان الروابط اللي بتوصل للعميل: الدومين الخاص (pub من site.json) لما الأخصائي على المحطة الافتراضية؛ وإلا عنوان المحطة نفسه. الطلبات نفسها تفضل على hxRelay()
function hxPub() { var r = hxRelay(), d = hxDef(), p = String(d.pub || '').trim().replace(/\/+$/, ''); return p && hxUrlOk(p) && r === String(d.relay || '').trim().replace(/\/+$/, '') ? p : r; }
function hxLink(inv) { return hxPub() + '/#t=' + inv.tok + '.' + inv.fp; }
function hxWaText(inv) { if (inv.cu) return 'مرحباً ' + inv.label + '،\nأرسل لك ' + (HX.st.name || 'أخصائي التغذية') + ' بيانات دخولك إلى تطبيق «زنها» لتسجيل بياناتك واستلام خطتك:\n\nنزّل التطبيق على جوالك بضغطة واحدة: ' + hxPub() + '/?i=1&u=' + encodeURIComponent(inv.cu) + '\n(أو افتح ' + hxPub() + ' ثم اختر «لديّ اسم مستخدم وكلمة سر»)\nاسم المستخدم: ' + inv.cu + '\nكلمة السر: ' + inv.cp + '\n\nشخصية ولا تشاركها، وصالحة حتى ' + new Date(inv.exp * 1000).toLocaleDateString('ar') + '.'; return 'مرحباً ' + inv.label + '،\nأرسل لك ' + (HX.st.name || 'أخصائي التغذية') + ' رابط تطبيق «زنها» لتسجيل بياناتك واستلام خطتك الغذائية على جوالك:\n' + hxLink(inv) + '\n\nالرابط شخصي ويُستعمل مرة واحدة، وصالح حتى ' + new Date(inv.exp * 1000).toLocaleDateString('ar') + '.'; }
function hxWa(inv) { var p = hxPhone(inv.phone); return 'https://wa.me/' + (p || '') + '?text=' + encodeURIComponent(hxWaText(inv)); }
var HX_PW = 'abcdefghjkmnpqrstuvwxyz23456789';
function hxRnd(n) { var a = crypto.getRandomValues(new Uint8Array(n)), o = ''; for (var i = 0; i < n; i++) o += HX_PW[a[i] % HX_PW.length]; return o; }
function hxCredMake(h, inv, un, pw) {                              // اسم مستخدم + كلمة سر ← غلاف الدعوة (tok.fp) مشفّر بكلمة السر، يُسجَّل على المحطة؛ ولا يُرسَل رابط
  un = un || ('hs' + hxRnd(6)); pw = pw || (hxRnd(4) + '-' + hxRnd(4) + '-' + hxRnd(4));
  return Promise.all([HXC0.userHash(un), HXC0.credSeal(pw, inv.tok + '.' + inv.fp)]).then(function (r) { return hxFetch('POST', '/v1/creds', { uh: r[0], h: h, salt: r[1].salt, iter: r[1].iter, blob: r[1].blob }, true).then(function () { inv.cu = un; inv.cp = pw; inv.cuh = r[0]; return hxSave(); }); });
}
// 1.16: pre = ما يعرفه الأخصائي عن العميل (الجنس، العمر، الطول، الوزن) يُعبّأ مسبقاً، مشفّراً بمفتاح مشتق من رمز الدعوة فلا تقرؤه المحطة (قرار المالك)
function hxPre(c) { if (!c) return null; var o = {}; if (c.sex) o.sex = c.sex; ['age', 'height', 'weight'].forEach(function (k) { if (+c[k] > 0) o[k] = +c[k]; }); return Object.keys(o).length ? o : null; }
function hxInvite(label, phone, days, sys, path, pre, form) {
  var tok = HXC0.token(), exp = Math.floor(Date.now() / 1000) + days * 86400, h, cat = hxCat(sys, path, form);
  return Promise.all([HXC0.tokenHash(tok), HXC0.fpOf(HX.st.ident.encPub)]).then(function (r) {
    h = r[0]; HX.st.inv[h] = { tok: tok, fp: r[1], label: label, phone: phone, exp: exp, at: Date.now(), sys: sys === 'g' ? 'g' : 'ex', path: sys === 'g' ? 'g' : path === 'tailor' ? 'tailor' : 'custom' };      // المسار: tailor تفصيل (v2 وخطة تلقائية) • g جرامات • custom يحدده الأخصائي
    return (pre ? HXC0.sha256('pre.' + tok).then(function (k) { return HXC0.gSeal(HXC0.b64u(k), pre); }).then(function (b) { cat.pre = b; }) : Promise.resolve()).then(function () { return hxFetch('POST', '/v1/invites', { h: h, label: label, exp: exp, cat: cat }, true); });
  }).then(function () { return hxSave(); }).then(function () { return HX.st.inv[h]; }).catch(function (e) { delete HX.st.inv[h]; throw e; });
}
// ---------- الإرسال للعميل (مشفّر لمفتاحه، ومعه السر المشترك)
var HX_PUSH = ['plan', 'msg', 'status', 'health', 'rwd', 'appt'];             // ما يصل العميلَ إشعاراً على جواله (علامات القراءة تصل بصمت)
function hxSendTo(cid, enc, tok, payload) {
  payload.a = tok; payload.ts = payload.ts || Date.now();
  return HXC0.seal(enc, payload).then(function (box) { return hxFetch('POST', '/v1/send', { to: cid, box: box, push: HX_PUSH.indexOf(payload.t) >= 0 }, true); });
}
function hxSend(c, payload) { return hxSendTo(c.hx.cid, c.hx.enc, c.hx.tok, payload); }
function hxClientOf(cid) { return S.clients.filter(function (c) { return c.hx && c.hx.cid === cid; })[0]; }
// ---------- 3.08: «أرسل إلى زنها» من آخر خطوة حتى لعميل لم يسجّل: رابط جديد مربوط بالعميل وخطته (inv.cl + inv.auto)، وأول ما يسجّل تُعتمد دعوته وتُرسل خطته الحالية تلقائياً
function hxAutoOk(req) {
  var iv = HX.st.inv[req.h], it = req.intake || {}; if (!iv || !iv.auto || !iv.cl) return false;
  if (!S.clients.some(function (q) { return q.code === iv.cl && !q.hx; })) return false;
  if ([].concat(it.cond || [], it.allg || []).filter(Boolean).length) { toast('📲 ' + (it.name || req.label) + ' سجّل في «زنها» وذكر حالة صحية أو حساسية: راجع طلبه واعتمده بنفسك قبل إرسال الخطة'); return false; }
  return true;
}
function hxAutoRun() {
  var q = HX.autoQ || []; HX.autoQ = [];
  return q.reduce(function (pr, cid) { return pr.then(function () { var r = HX.st.reqs[cid]; if (!r || !hxAutoOk(r)) return; return hxApprove(cid); }).catch(hxErr); }, Promise.resolve());
}
function hxPlanBlock(c) {
  var po = planOf(c); if (!po.has) return 'ولّد الخطة أولاً';
  if (c.kind !== 'athlete' && po.src === 'engine') { try { if (E.targets(ec(c), D).lowBlock) return 'السعرات اليدوية أقل من الحد الآمن: أكّدها في ملف العميل'; } catch (e) { } }
  if (po.src === 'athlete' && typeof athVal === 'function') { var vv = athVal(c); if (vv && !vv.canSend) return vv.blocking[0].msg; }
  if (c.kind !== 'athlete' && typeof g171Allergy === 'function') { try { if (g171Allergy(c).length) return 'في الخطة صنف من حساسية العميل'; } catch (e) { } }
  return '';
}
function hxSendBox(c, ok, label) {      // زر الإرسال في آخر خطوة (الحصص والجرامات)
  if (c.hx) return '<button data-a="hxSendPlan"' + (ok ? '' : ' disabled aria-disabled="true"') + '>' + IC('send') + ' ' + (label || 'أرسل الخطة إلى «زنها»') + '</button>';
  var h = HX.made && HX.madeFor === c.code && HX.st && HX.st.inv[HX.made] ? HX.made : '';
  return '<button data-a="hxSendNew"' + (ok ? '' : ' disabled aria-disabled="true"') + '>' + IC('send') + ' ' + (h ? 'ولّد رابطاً جديداً بالخطة' : 'أرسل الخطة إلى «زنها» (رابط جديد)') + '</button>'
    + '<span class="small hxsnote">العميل لم يسجّل في «زنها» بعد: يتولّد رابط جديد مربوط بخطته، وأول ما يسجّل منه تصله الخطة تلقائياً.</span>'
    + (h ? hxInvCard(h, HX.st.inv[h]).replace('hxinv', 'hxinv made') : '');
}
// ---------- الاستقبال
function hxPoll() {
  if (!hxOn() || HX.busy) return Promise.resolve(0);
  HX.busy = true; var got = 0, touched = {}, maxId = HX.st.after || 0;
  return hxFetch('GET', '/v1/inbox?after=' + (HX.st.after || 0), undefined, true).then(function (j) {
    return j.msgs.reduce(function (p, m) {
      return p.then(function () { maxId = Math.max(maxId, m.id); return hxHandle(m, touched); }).then(function (n) { got += n || 0; }).catch(function () { });
    }, Promise.resolve()).then(function () { return j.msgs.length; });
  }).then(function (n) {
    HX.err = ''; HX.last = Date.now(); HX.st.after = maxId;
    Object.keys(touched).forEach(function (k) { var c = S.clients.filter(function (x) { return x.code === k; })[0]; if (c) persist(c); });
    return hxSave().then(function () { return n ? hxFetch('POST', '/v1/ack', { upTo: maxId }, true).catch(function () { }) : 0; });
  }).catch(function (e) { HX.err = e.message; HX.last = Date.now(); }).then(function () {
    HX.busy = false; if (HX.autoQ && HX.autoQ.length) hxAutoRun();
    if (got) { var c = cur(); if (S.view === 'hx' || (c && S.view === 'client' && typeof cfLive === 'function' && cfLive())) hxRe(); hxRail(); }
    return got;
  });
}
function hxHandle(m, touched) {
  var st = HX.st;
  if (m.kind === 'join') {                                       // رسالة نظام من المحطة: انضمّ عميل عبر دعوة (بلا بيانات شخصية)
    var b = m.body || {}, inv = st.inv[b.inv]; if (!inv || st.reqs[b.cid]) return 0;
    inv.used = b.cid; st.reqs[b.cid] = { cid: b.cid, sigPub: b.sigPub, encPub: b.encPub, label: inv.label || b.label, phone: inv.phone, h: b.inv, at: m.ts * 1000, st: 'join', msgs: [] };
    return 0;
  }
  if (m.kind !== 'e') return 0;
  var req = st.reqs[m.from], c = req ? null : hxClientOf(m.from), tok = req ? (st.inv[req.h] || {}).tok : c && c.hx.tok, enc = req ? req.encPub : c && c.hx.enc;
  if (!tok) return 0;
  return HXC0.open(st.ident, m.body).then(function (p) {
    if (!p || p.a !== tok) return 0;                              // ليست من صاحب الدعوة: تُهمل
    if (req) return hxReq(req, p, enc);
    touched[c.code] = 1; return hxIn(c, p);
  });
}
function hxReq(req, p, enc) {                                     // قبل الاعتماد: بيانات التسجيل والمحادثة فقط
  if (p.t === 'intake') {
    return HXC0.fpOf(enc).then(function (fp) {
      if (p.fp !== fp || !p.p || !String(p.p.name || '').trim()) return 0;
      if (p.p.cq && p.p.cq.x_waist != null && !(+p.p.cq.x_waist > 30 && +p.p.cq.x_waist < 300)) delete p.p.cq.x_waist; /* 2.04 نطاق الوسط كما في رسالة prof */ req.intake = p.p; req.st = 'new'; req.at = p.ts || Date.now(); if (hxAutoOk(req)) { HX.autoQ = (HX.autoQ || []).concat([req.cid]); return 1; } toast('📲 طلب جديد من «زنها»: ' + p.p.name); return 1;
    });
  }
  if (p.t === 'msgdel') { hxDelIn(req.msgs, p, req); return 1; }
  if (p.t === 'msg' && p.text) { req.msgs = (req.msgs || []).concat([hxVo({ from: 'c', t: String(p.text).slice(0, 2000), ts: +p.ts || Date.now(), ctx: p.ctx || '' }, p)]).slice(-200); req.unread = (req.unread || 0) + 1; toast('💬 ' + (req.intake ? req.intake.name : req.label) + ': ' + String(p.text).slice(0, 60)); return 1; }
  if (p.t === 'rq') { var q0 = hxQuiz(p); if (!q0) return 0; req.quiz = q0; toast('🧭 ' + ((req.intake || {}).name || req.label) + ' أجاب على أسئلة اختيار النظام'); return 1; }
  return 0;
}
// إجابات «اختيار النظام» من «زنها»: تُنقّى المفاتيح، ويُقبل الاختيار فقط إن كان نظاماً موجوداً في المكتبة
function hxQuiz(p) {
  if (!p.ans || typeof p.ans !== 'object') return null; var a = {}, keys = ['goal', 'region', 'cond', 'concern', 'veg', 'style', 'cut', 'train', 'why', 'prev', 'last', 'act', 'routine', 'sex', 'age', 'wt', 'ht'];
  keys.forEach(function (k) { var v = p.ans[k]; if (v == null) return; a[k] = Array.isArray(v) ? v.map(String).slice(0, 10) : typeof v === 'number' ? v : String(v).slice(0, 20); });
  var ok = function (id) { return id && (!window.RL || !RL.idx || RL.plan(id)); };
  return { ans: a, pick: ok(p.pick) ? String(p.pick) : '', top: (p.top || []).filter(ok).slice(0, 3), at: p.ts || Date.now() };
}
function hxIn(c, p) {                                              // بعد الاعتماد: المتابعة اليومية، الوزن، التفضيلات، الصحة، المحادثة
  var x = c.hx, nm = c.name || x.label || '';
  if (p.t === 'bk') { if (/^[A-Za-z0-9_-]{43}$/.test(String(p.k)) && /^[A-Za-z0-9_-]{43}$/.test(String(p.r))) x.bk = { k: String(p.k), r: String(p.r), at: +p.ts || Date.now() }; return 0; }   // 2.43 مفتاح نسخة العميل الاحتياطية ورمز استرجاعها (طرفاً لطرف؛ يدخل نسخة الأخصائي)
  if (p.t === 'log' && /^\d{4}-\d{2}-\d{2}$/.test(p.d)) {
    x.logs = x.logs || {}; x.logs[p.d] = { dow: p.dow, pv: p.pv, ck: p.ck || {}, sw: p.sw || {}, note: p.note || {}, skip: p.skip || {}, water: +p.water || 0, done: +p.done || 0, n: +p.n || 0, ts: p.ts, h: p.h && typeof p.h === 'object' && JSON.stringify(p.h).length < 2000 ? p.h : {}, hs: Array.isArray(p.hs) ? p.hs.slice(0, 12).map(String) : [], off: hxOff(p.off), offT: String(p.offT || '').slice(0, 500), sub: +p.sub || 0, pl: p.pl && +p.pl.n > 0 ? { d: Math.max(0, Math.min(+p.pl.d || 0, +p.pl.n)), n: Math.min(40, +p.pl.n) } : null };
    if (p.off && (p.off.sym || p.off.change) && !(x.flags || {})[p.d]) { x.flags = x.flags || {}; x.flags[p.d] = 1; x.unread = (x.unread || 0) + 1; toast('🩺 ' + nm + (p.off.sym ? ' سجّل أعراضاً اليوم' : ' يطلب تعديل النظام')); return 1; }
    var ks = Object.keys(x.logs).sort(); if (ks.length > 90) ks.slice(0, ks.length - 90).forEach(function (k) { delete x.logs[k]; });
    return 0;                                                       // المتابعة تُحدَّث بصمت (بلا إشعار لكل لمسة)
  }
  if (p.t === 'pantry' && p.p && typeof p.p === 'object') {     // 0.52: «المتوفر عندي» لكل وجبة
    var pn = { at: +p.at || Date.now(), noS: !!p.noS }; ['B', 'L', 'D', 'S'].forEach(function (k) { var m = p.p[k] || {}, o = {}; Object.keys(m).slice(0, 300).forEach(function (n) { if ((m[n] === 'h' || m[n] === 'c') && n.length <= 80) o[n] = m[n]; }); pn[k] = o; });
    c.pantry = pn; if (c.panUse == null) c.panUse = true; toast('🛒 ' + nm + ' أرسل قائمة المتوفر عنده'); return 1;
  }
  if (p.t === 'prof' && p.ans && typeof p.ans === 'object') {       // 0.52: «أكمل ملفك» (المرحلة الثانية من الاستمارة)
    var a = {}, S1 = function (v) { return String(v == null ? '' : v).slice(0, 80); }, AR = function (v) { return Array.isArray(v) ? v.slice(0, 10).map(S1) : []; };
    ['job', 'nat', 'natT', 'mar', 'vitT', 'tr', 'trM', 'fol'].forEach(function (k) { if (p.ans[k]) a[k] = S1(p.ans[k]); }); ['vit', 'trT', 'ch'].forEach(function (k) { if (p.ans[k]) a[k] = AR(p.ans[k]); });
    if (Array.isArray(p.ans.trD)) a.trD = p.ans.trD.filter(function (d) { return d >= 0 && d <= 6; }).map(Number); if (+p.ans.waist > 30 && +p.ans.waist < 300) a.waist = +p.ans.waist;
    c.prof = Object.assign({ at: Date.now() }, a);
    // 0.60 (T1): إجابة العميل اقتراح يعتمده الأخصائي، لا تكتب فوق «أيام التمرين»
    if (a.trD && a.trD.length) c.wdaysProp = { v: a.trD.slice(), at: Date.now() };
    toast('📋 ' + nm + ' أكمل ملفه'); return 1;
  }
  if (p.t === 'weight' && +p.w > 20 && +p.w < 400) { x.weights = (x.weights || []).concat([[p.ts || Date.now(), Math.round(+p.w * 10) / 10]]).slice(-200); c.weight = Math.round(+p.w * 10) / 10; toast('⚖ ' + nm + ' سجّل وزنه: ' + c.weight + ' كجم'); return 1; }
  if (p.t === 'prefs' && p.food) {                                  // ما لا يحبه العميل يُضاف تلقائياً إلى «يتجنبها»، وما يحبه إلى «المفضلة»
    var no = [], lv = []; Object.keys(p.food).forEach(function (f) { if (p.food[f] === 'no') no.push(f); else if (p.food[f] === 'love') lv.push(f); });
    var was = (x.prefs && x.prefs.food) || {}, add = no.filter(function (f) { return (c.avoid || []).indexOf(f) < 0; });
    c.avoid = (c.avoid || []).filter(function (f) { return !(was[f] === 'no' && p.food[f] !== 'no'); }).concat(add);
    c.love = (c.love || []).filter(function (f) { return !(was[f] === 'love' && p.food[f] !== 'love') && no.indexOf(f) < 0; }).concat(lv.filter(function (f) { return (c.love || []).indexOf(f) < 0; }));
    x.prefs = { food: p.food, like: p.like || {}, nope: p.nope || {} }; x.prefLog = (x.prefLog || []).concat((p.changes || []).map(function (q) { return { t: q.t, f: q.f, n: q.n, ts: p.ts }; })).slice(-100);
    if (add.length) toast('🚫 ' + nm + ': أُضيف إلى «يتجنبها» — ' + add.slice(0, 3).join('، ')); return 1;
  }
  if (p.t === 'health') { x.health = { cond: (p.cond || []).filter(function (k) { return D.conditions.indexOf(k) >= 0; }), allg: p.allg || [], note: String(p.note || '').slice(0, 500), at: p.ts }; toast('🩺 ' + nm + ' يطلب تعديل حالته الصحية'); return 1; }
  if (p.t === 'msg' && p.text) { x.msgs = (x.msgs || []).concat([hxVo({ from: 'c', t: String(p.text).slice(0, 2000), ts: +p.ts || Date.now(), ctx: String(p.ctx || '').slice(0, 120) }, p)]).slice(-300); x.unread = (x.unread || 0) + 1; toast('💬 ' + nm + ': ' + String(p.text).slice(0, 60)); return 1; }
  if (p.t === 'read') { (x.msgs || []).forEach(function (q) { if (q.from === 'd' && q.ts <= p.upTo) q.read = 1; }); return 0; }
  if (p.t === 'msgdel') { hxDelIn(x.msgs, p, x); return 1; }
  if (p.t === 'rq') { var q = hxQuiz(p); if (!q) return 0; x.quiz = q; if (RDS && RDS.ans) delete RDS.ans[c.code]; toast('🧭 ' + nm + (q.pick && window.RL ? ' اختار من المكتبة: ' + RL.label(RL.plan(q.pick)) : ' أجاب على أسئلة اختيار النظام')); return 1; }
  return 0;
}
// عادات العميل من «زنها» (ملخص اليوم في المتابعة): ✓ ما أنجزه من العادات التي يتابعها
var HX_NEW = function (ic, nm, fmt, ok) { return [ic, function (v) { return fmt(v); }, ok]; };
var HX_HB = { adhkarPm: ['🌙', function (v) { var n = ((v && v.c) || []).reduce(function (a, x) { return a + (+x || 0); }, 0); return n >= 259 ? 'أذكار المساء' : 'أذكار المساء ' + Math.round(n / 259 * 100) + '%'; }, function (v) { return ((v && v.c) || []).reduce(function (a, x) { return a + (+x || 0); }, 0) >= 259; }],
  social: HX_NEW('📵', '', function (v) { return v ? 'يوم بلا سوشيال ميديا' : 'تصفّح'; }, function (v) { return v === 1; }), sunset: HX_NEW('📴', '', function (v) { return v ? 'شاشات مطفأة قبل النوم' : 'سهر مع الشاشة'; }, function (v) { return v === 1; }),
  gratitude: HX_NEW('🌸', '', function (v) { return v + '/3 نعم'; }, function (v) { return v >= 3; }), sunlight: HX_NEW('☀️', '', function (v) { return v + ' د شمس'; }, function (v) { return v >= 15; }), breaks: HX_NEW('⏱', '', function (v) { return v + ' فواصل حركة'; }, function (v) { return v >= 5; }),
  reading: HX_NEW('📖', '', function (v) { return v + ' د قراءة'; }, function (v) { return v >= 10; }), meds: HX_NEW('💊', '', function (v) { return v ? 'الدواء في موعده' : 'تأخر عن دوائه'; }, function (v) { return v === 1; }), stretch: HX_NEW('🧘', '', function (v) { return v + ' د تمدّد'; }, function (v) { return v >= 5; }), postwalk: HX_NEW('🚶', '', function (v) { return v + ' مشي بعد الوجبة'; }, function (v) { return v >= 1; }),
  adhkar: ['📿', function (v) { var n = ((v && v.c) || []).reduce(function (a, x) { return a + (+x || 0); }, 0); return n >= 254 ? 'أذكار الصباح' : 'أذكار الصباح ' + Math.round(n / 254 * 100) + '%'; }, function (v) { return ((v && v.c) || []).reduce(function (a, x) { return a + (+x || 0); }, 0) >= 254; }], steps: ['🚶', function (v) { return v + ' خطوة'; }, function (v) { return v >= 8000; }], sleep: ['😴', function (v) { return v + ' س نوم'; }, function (v) { return v >= 7 && v <= 9; }], veg: ['🥗', function (v) { return v + '/5 خضار وفاكهة'; }, function (v) { return v >= 5; }],
  sugar: ['🍬', function (v) { return v ? 'بلا سكر' : 'تناول سكراً'; }, function (v) { return v === 1; }], move: ['⚡', function (v) { return v + ' د نشاط'; }, function (v) { return v >= 30; }], breath: ['🫧', function (v) { return v + ' جلسة تنفّس'; }, function (v) { return v >= 1; }],
  mindful: ['🍽', function (v) { return (v || []).length + ' وجبات بوعي'; }, function (v) { return (v || []).length >= 2; }], kitchen: ['🌙', function (v) { return v ? 'المطبخ مغلق ليلاً' : 'أكل بعد العشاء'; }, function (v) { return v === 1; }], coffee: ['☕', function (v) { return v + ' كوب قهوة'; }, function (v) { return v <= 3; }] };
function hxHabits(l) { var h = l.h || {}; return Object.keys(h).filter(function (k) { return HX_HB[k] && h[k] != null; }).map(function (k) { var d = HX_HB[k]; return (d[2](h[k]) ? '✓' : '✗') + d[0] + ' ' + d[1](h[k]); }).join(' • '); }
// ---------- الاعتماد: الطلب ← عميل جديد في «زنها Pro»
function hxMap(q) {
  var food = q.food || {}, flat = function (o) { return ['B', 'L', 'D', 'S'].reduce(function (a, k) { return a.concat((o || {})[k] || []); }, []); }, act = D.settings.activity[+q.act] || D.settings.activity[2], goal = D.settings.goals[+q.goal] || D.settings.goals[2];
  var nums = function (v, lo, hi, d) { v = +v; return v >= lo && v <= hi ? v : d; }, al = D.allergens.map(function (a) { return a.label; });
  var notes = [q.meds ? 'الأدوية والمكملات: ' + q.meds : '', q.notes ? 'ملاحظات العميل: ' + q.notes : '', (q.ws ? 'الاستيقاظ ' + (q.wake || '—') + ' • النوم ' + (q.sleep || '—') : '') + (q.wdays && q.wdays.length ? ' • التمرين: ' + q.wdays.map(function (i) { return D.days[i]; }).join('، ') : ''), 'سُجّل من «زنها» ' + new Date().toLocaleDateString('ar')].filter(Boolean).join('\n');
  return {
    name: String(q.name || '').trim().slice(0, 80), phone: String(q.phone || '').slice(0, 30), sex: q.sex === 'أنثى' ? 'أنثى' : 'ذكر', age: nums(q.age, 5, 110, 30), weight: nums(q.weight, 20, 400, 80), height: nums(q.height, 80, 250, 170),
    wdays: Array.isArray(q.wdays) ? q.wdays.filter(function (d) { return d >= 0 && d <= 6; }).map(Number) : [],
    activity: act[0], goal: goal[0], meals: nums(q.nmeals, 3, 6, 5), conditions: (q.cond || []).filter(function (k) { return D.conditions.indexOf(k) >= 0; }), allergens: (q.allg || []).filter(function (k) { return al.indexOf(k) >= 0; }),
    love: Object.keys(food).filter(function (f) { return food[f] === 'love'; }), avoid: Object.keys(food).filter(function (f) { return food[f] === 'no'; }), favMeals: flat(q.like), excludedMeals: flat(q.nope), notes: notes,
    safety: hxSafety(q)
  };
}
// 1.16 أسئلة السلامة (قرار المالك): حامل/مرضع، أدوية سكر، أقل من 18 (من العمر). أي «نعم» تنبيه أحمر للأخصائي
function hxSafety(q) { var a = +q.age; return { preg: q.preg === 'y', dmed: q.dmed === 'y', minor: a > 0 && a < 18, asked: !!(q.dmed || q.preg) }; }
function safetyFlags(s) { if (!s) return []; var o = []; if (s.preg) o.push('حامل أو مرضع'); if (s.dmed) o.push('يأخذ إنسولين أو أدوية لخفض السكر (خطر هبوط السكر مع العجز)'); if (s.minor) o.push('أقل من 18 سنة'); return o; }
function safetyBanner(s) { var f = safetyFlags(s); return f.length ? '<div class="safeb" role="alert">⚠ <b>تنبيه سلامة:</b> ' + esc(f.join(' • ')) + '. راجع الحالة قبل اعتماد السعرات والنظام.</div>' : ''; }
function hxQA(q) { return (q.qa || []).filter(function (x) { return Array.isArray(x) && x[0] && x[1]; }).map(function (x) { return [String(x[0]).slice(0, 160), String(x[1]).slice(0, 600)]; }); }
function hxMapG(q) {                                                // استبيان نظام الجرامات ← عميل نظام الجرامات
  var AD = window.ATHLETE, food = q.food || {}, nums = function (v, lo, hi, d) { v = +v; return v >= lo && v <= hi ? v : d; }, types = AD.dayTypes.map(function (x) { return x.n; }), fn = AD.foods.map(function (f) { return f.n; });
  var sch = Array.isArray(q.sched) && q.sched.length === 7 ? q.sched.map(function (x) { var t = types.indexOf(x && x.type) >= 0 ? x.type : types[0]; return { type: t, min: t === types[0] ? 0 : nums(x.min, 0, 600, 60), time: /^\d{2}:\d{2}$/.test(x.time || '') ? x.time : '' }; }) : null;
  var notes = [(q.cond || []).length || (q.allg || []).length ? 'الحالة الصحية والحساسية: ' + (q.cond || []).concat(q.allg || []).join('، ') : '', q.meds ? 'الأدوية: ' + q.meds : '', q.supp ? 'المكملات: ' + q.supp : '', q.notes ? 'ملاحظات العميل: ' + q.notes : '',
    q.ws ? 'الاستيقاظ ' + (q.wake || '—') + ' • النوم ' + (q.sleep || '—') : '', hxQA(q).length ? 'إجابات الاستبيان:\n' + hxQA(q).map(function (x) { return '• ' + x[0] + ': ' + x[1]; }).join('\n') : '', 'سُجّل من «زنها» ' + new Date().toLocaleDateString('ar')].filter(Boolean).join('\n');
  var o = { name: String(q.name || '').trim().slice(0, 80), phone: String(q.phone || '').slice(0, 30), sex: q.sex === 'أنثى' ? 'أنثى' : 'ذكر', age: nums(q.age, 5, 110, 28), weight: nums(q.weight, 20, 400, 80), height: nums(q.height, 80, 250, 175), bf: nums(q.bf, 3, 70, '') ,
    sport: String(q.sport || '').slice(0, 60), love: Object.keys(food).filter(function (f) { return food[f] === 'love' && fn.indexOf(f) >= 0; }), avoid: Object.keys(food).filter(function (f) { return food[f] === 'no' && fn.indexOf(f) >= 0; }), notes: notes };
  if (AD.phases.some(function (x) { return x.n === q.gphase; })) o.phase = q.gphase; if (sch) o.schedule = sch;
  return o;
}
function hxApproveLinked(cid, req, c) {                            // دعوة مربوطة بعميل موجود (مثل عميل مستورد بخطته): يُربط ولا يُنشأ عميل ثانٍ، وتُرسَل خطته فور الاعتماد
  var it = req.intake || {}, hl = [].concat(it.cond || [], it.allg || []).filter(Boolean); if (hl.length) c.notes = (c.notes ? c.notes + '\n' : '') + 'من تسجيل العميل في «زنها»: ' + hl.join('، ');
  c.hx = { cid: cid, enc: req.encPub, tok: HX.st.inv[req.h].tok, label: req.label, msgs: req.msgs || [], unread: req.unread || 0, logs: {}, weights: [[Date.now(), +it.weight || c.weight]], prefLog: [], prefs: { food: it.food || {}, like: it.like || {}, nope: it.nope || {} }, intake: it, planV: 0, since: Date.now(), quiz: req.quiz || null };
  return persist(c).then(function () { return hxSend(c, { t: 'status', st: 'approved', code: c.code, dname: HX.st.name, dph: typeof meThumb === 'function' ? meThumb() : '' }); }).then(function () { delete HX.st.reqs[cid]; delete HX.st.inv[req.h]; return hxSave(); }).then(function () {
    S.view = 'client'; S.cur = c.code; S.tab = 'client'; S.versions = []; render(); toast('✓ رُبط «' + c.name + '» بـ«زنها»' + (c.plan || c.rawSnap ? ' — جارٍ إرسال خطته وبرنامجه…' : ''));
    if (planOf(c).has) setTimeout(function () { A.hxSendPlan(); }, 200);
  });
}
function hxApprove(cid) {
  var req = HX.st.reqs[cid]; if (!req || !req.intake) return Promise.resolve();
  var iv0 = HX.st.inv[req.h], ex = iv0 && iv0.cl && S.clients.filter(function (q) { return q.code === iv0.cl && !q.hx; })[0]; if (ex) return hxApproveLinked(cid, req, ex);
  var g = req.intake.sys === 'g', c = newClient(g ? 'ath' : ''); Object.assign(c, g ? hxMapG(req.intake) : hxMap(req.intake));
  if (g && +req.intake.nmeals >= 2 && typeof athSetMealCount === 'function') athSetMealCount(c, Math.min(8, +req.intake.nmeals));
  if (!g && (req.intake.path === 'tailor' || req.intake.tform)) {                         // 1.02: إجابات مسار التفصيل ← ملف العميل
    var it = req.intake, fr = it.freq || {}, pan = { B: {}, L: {}, D: {}, S: {} };
    if (fr && (+fr.poultry + +fr.red + +fr.fish) > 0) c.freq = { poultry: +fr.poultry || 0, red: +fr.red || 0, fish: +fr.fish || 0 };
    Object.keys(it.mfood || {}).forEach(function (t) { if (!pan[t]) return; Object.keys(it.mfood[t]).forEach(function (n) { if (it.mfood[t][n] === 'love' && D.foods.some(function (f) { return f.n === n; })) pan[t][n] = 'h'; }); }); c.pantry = pan;
    c.intakePrefs = { fast: { no: 'no', mt: 'mt', rm: 'rm' }[it.fast] || '', week: { mix: 'mix', varied: 'varied', fixed: 'fixed' }[it.week] || '', cook: { me: 'me', fam: 'fam', out: 'out' }[it.cook] || '', out: { rare: 'rare', some: 'some', often: 'often' }[it.out] || '', scale: { yes: 'yes', mix: 'mix', no: 'no' }[it.scale] || '', target: +it.target > 0 && +it.target < 400 ? +it.target : 0 };      // 1.15 م0: حقول تقرؤها المحركات وتبويب التوليد
    if (it.cc === 'eg' || it.cc === 'sa') c.cuisine = it.cc; c.life = it.cook === 'out' ? 'quick' : it.out === 'often' ? 'travel' : 'home';
    c.notes += '\nمسار التفصيل: ' + ['الوزن المستهدف ' + (+it.target ? it.target + ' كجم' : 'لم يحدده'), 'الأسبوع: ' + ({ mix: 'فطور وعشاء ثابتان وغداء متنوع', varied: 'أيام مختلفة', fixed: 'قائمة ثابتة وبدائل' }[it.week] || '—'), 'الطبخ: ' + ({ me: 'بنفسه', fam: 'أهله', out: 'يطلب غالباً' }[it.cook] || '—'), 'خارج البيت: ' + ({ rare: 'نادراً', some: 'مرة أو مرتين أسبوعياً', often: 'كثيراً' }[it.out] || '—'), 'الصيام: ' + ({ no: 'لا', mt: 'الاثنين والخميس', rm: 'رمضان فقط' }[it.fast] || '—'), 'الكميات: ' + ({ yes: 'بالجرام', mix: 'جرامات للحوم والنشويات', no: 'مقاييس منزلية' }[it.scale] || '—'), 'البلد: ' + (it.ccRaw || '—')].join(' • ');
  }
  if (!g && hxQA(req.intake).length) c.notes += '\nإجابات الاستبيان:\n' + hxQA(req.intake).map(function (x) { return '• ' + x[0] + ': ' + x[1]; }).join('\n');
  c.hx = { cid: cid, enc: req.encPub, tok: HX.st.inv[req.h].tok, label: req.label, msgs: req.msgs || [], unread: req.unread || 0, logs: {}, weights: [[Date.now(), c.weight]], prefLog: [], prefs: { food: req.intake.food || {}, like: req.intake.like || {}, nope: req.intake.nope || {} }, intake: req.intake, planV: 0, since: Date.now(), quiz: req.quiz || null };
  var tailor = !g && iv0 && iv0.path === 'tailor', auto = false; c.path = g ? 'g' : tailor ? 'tailor' : 'custom';
  if (tailor) {                                                      // مسار التفصيل: المحرك الجديد، بلا وجبات البنك، وخطة تُولَّد فوراً للمراجعة (لا تصل العميل قبل أن يرسلها الأخصائي)
    c.v2 = true; c.noBank = { B: true, L: true, D: true, S: true }; c.favMeals = []; c.excludedMeals = [];
    if (typeof two318 === 'function' && two318()) c.plan = null;      // 3.18: مفيش خطة تلقائية بالمحرك القديم؛ الأخصائي يبدأ من «مسار الحصص»
    else try { c.plan = E.planWeek(ec(c), D); auto = true; } catch (e) { c.plan = null; }
  }
  S.clients.push(c);
  return persist(c).then(function () { return hxSend(c, { t: 'status', st: 'approved', code: c.code, dname: HX.st.name, dph: typeof meThumb === 'function' ? meThumb() : '' }); }).then(function () {
    delete HX.st.reqs[cid]; delete HX.st.inv[req.h]; return hxSave();
  }).then(function () { S.view = 'client'; S.cur = c.code; S.tab = auto ? 'pw' : 'gen'; if (auto) S.page = 'sum'; else { c.gen = { step: 2, v: 2 }; save(); } S.versions = []; render(); toast(auto ? '✓ اعتُمد «' + c.name + '» — نافذة الأخصائي: تعرّف عليه ثم اختر النظام أو أبقِ خطة التفصيل وأرسلها' : '✓ اعتُمد «' + c.name + '» عميلاً جديداً (' + c.code + ') — راجع بياناته ثم ولّد الخطة وأرسلها إلى «زنها»'); });
}
// ---------- لقطة الخطة لتطبيق العميل (نفس شكل نموذج «زنها»: [مجموعة، صنف، نص، بدائل[[صنف، نص]]])
function hxSnap(c) {
  var p = c.plan, T = p.targets || {}, av = c.avoid || [];
  return {
    kcal: Math.round(T.kcal || 0), pro: Math.round(T.pro || 0), cho: Math.round(T.cho || 0), fat: Math.round(T.fat || 0), water: Math.round((T.water || 0) * 100) / 100, groups: D.groups,
    dayNames: p.days.map(function (d, i) { return dayName(p, i); }),
    days: p.days.map(function (d) {      // 2.93: free=1 لأيام التوزيع الحر (يخفي أدوات الاستبدال في «زنها»)، والسعرات = actualKcal للخطط المعدلة في V4 وkcal المحفوظ للقديمة
      var fr = { slots: d.slots.map(function (s) {
        return { name: mealNm(p, s), type: s.type, time: s.time || '', kcal: Math.round(s.actualKcal != null ? s.actualKcal : s.kcal || 0), meal: s.mealLabel || s.meal || '', lines: s.lines.map(function (l) {
          var alts = []; if (!(d.exchangeStudio && d.exchangeStudio.free)) try { alts = E.alternatives(l, s.type, p, D, 10).filter(function (a) { return av.indexOf(a.name) < 0; }).slice(0, 6).map(function (a) { return [a.name, a.text]; }); } catch (e) { }
          return [l.g, l.name, l.label || l.text, alts];
        }) };
      }) };
      if (d.exchangeStudio && d.exchangeStudio.free) fr.free = 1; return fr;
    })
  };
}
// لقطة خطة نظام الجرامات: نفس شكل «زنها» مع أهداف كل يوم، والسطر = [فئة، صنف، «الجرامات + المقياس المنزلي»، بدائل بجرامات تعادل الماكرو الرئيسي]
function hxSnapG(c) {
  var AD = window.ATHLETE, p = c.plan, cats = [], ci = {}, av = c.avoid || [], ex = ec(c), by = Ath.index(AD), rec = {}, r = function (x) { return Math.round(x || 0); };
  var cat = function (n) { var f = AD.foods.filter(function (x) { return x.n === n; })[0], g = (f && f.g) || 'أخرى'; if (ci[g] === undefined) { ci[g] = cats.length; cats.push(g); } return ci[g]; };
  var txt = function (it, g) { var hm = window.AthImport && AthImport.hmText(it.hm, g); return g + ' جم ' + (it.label || it.n) + (hm ? ' (' + hm + ')' : ''); };
  var days = p.days.map(function (d) {
    return { type: d.t.type, kcal: r(d.t.kcal), p: r(d.t.p), c: r(d.t.c), f: r(d.t.f), water: Math.round(d.t.water * 10) / 10, slots: d.meals.map(function (m) {
      var s = Ath.sum(m.items);
      var dsh = m.dish && /^[-_A-Za-z0-9]{11}$/.test(m.dish.v || '') ? m.dish : null, ml = (dsh ? dsh.t + ' • ' : '') + 'بروتين ' + r(s.p) + ' • كارب ' + r(s.c) + ' • دهون ' + r(s.f) + ' جم';      // 3.07: اسم الطبق + فيديوه كوصفة في «زنها»
      if (dsh) rec[ml] = { steps: [], mins: 0, img: '', yt: dsh.v, tip: 'فيديو «' + dsh.t + '» لطريقة التحضير بس. المقادير والأوزان من خطتك.' + (dsh.n ? ' ' + dsh.n : '') };
      return { name: mealNm(p, { si: m.si, name: m.name }), type: Ath.mealType(m.name), time: m.time || '', kcal: r(s.k), meal: ml, lines: m.items.map(function (it) {
        var alts = []; try { alts = Ath.alts(AD, ex, it, m.type).filter(function (f) { return av.indexOf(f.n) < 0; }).slice(0, 6).map(function (f) { var g = Ath.swapGrams(AD, it, by[f.id] || f); return [f.n, txt(f, g)]; }); } catch (e) { }
        return [cat(it.n), it.label || it.n, txt(it, it.g), alts];
      }) };
    }) };
  });
  var T0 = p.days[0].t;
  var o = { sys: 'g', kcal: r(T0.kcal), pro: r(T0.p), cho: r(T0.c), fat: r(T0.f), water: Math.round(T0.water * 10) / 10, groups: cats, dayNames: p.days.map(function (d, i) { return dayName(p, i); }), days: days };
  if (Object.keys(rec).length) o.recipes = rec; return o;
}
// ---------- الواجهة
function hxCounts() {
  var r = HX.st ? Object.keys(HX.st.reqs).map(function (k) { return HX.st.reqs[k]; }) : [];
  return { req: r.filter(function (q) { return q.st === 'new'; }).length, msg: S.clients.reduce(function (a, c) { return a + ((c.hx && c.hx.unread) || 0) + (c.hx && c.hx.health ? 1 : 0); }, 0) + r.reduce(function (a, q) { return a + (q.unread || 0); }, 0) };
}
function hxBadge() { var n = hxCounts(), t = n.req + n.msg; document.title = (t ? '(' + t + ') ' : '') + (typeof rtTitle === 'function' ? rtTitle() : 'زنها Pro'); return t; }
function hxRail() { var t = hxBadge(), b = document.querySelector('[data-a="hxv"] em'); if (b) { b.textContent = t || ''; b.style.display = t ? '' : 'none'; } }
function hxAgo(ts) { if (!ts) return '—'; var m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'الآن' : m < 60 ? 'قبل ' + m + ' د' : m < 1440 ? 'قبل ' + Math.round(m / 60) + ' س' : new Date(ts).toLocaleDateString('ar'); }
function hxSetPage() {
  var st = HX.st || {}, d = hxDef(), on = hxOn(), relay = hxRelay(), admin = S.mode === 'admin';
  return '<h3>📲 «زنها» — تطبيق العميل</h3><p class="small">ادعُ عميلك برابط على واتساب: يسجّل بياناته وصحته وما يحب وما لا يحب في «زنها» على جواله، فتصلك هنا طلباً تعتمده بضغطة، ثم تُرسل له خطته ويتابع يومه بلمسة. كل البيانات مشفّرة من جهازك إلى جواله؛ المحطة الوسيطة ترى نصاً مشفّراً فقط.</p>'
    + (on ? '<div class="ok">✓ متصل بالمحطة <b dir="ltr">' + esc(relay) + '</b> باسم «' + esc(st.name) + '». آخر تحقق: ' + hxAgo(HX.last) + (HX.err ? ' — <span style="color:#c0392b">' + esc(HX.err) + '</span>' : '') + '</div><p class="two"><button data-a="hxCheck">↻ تحقق الآن</button><button class="sec" data-a="hxv">طلبات «زنها»</button></p>' + hxNotifRow(false)
      + '<div class="row"><div><label>رمز الدولة لروابط واتساب</label><input data-hx="cc" value="' + esc(st.cc || '966') + '" inputmode="numeric" dir="ltr"></div><div><label>اسمك كما يراه العميل</label><input data-hx="name" value="' + esc(st.name) + '"></div></div>'
      + '<p class="small">لتغيير المحطة أو نقل الربط إلى جهاز آخر: افصل هذا الجهاز ثم اربطه من جديد (العملاء المرتبطون يبقون مرتبطين بهذا الجهاز فقط).</p><button class="sec sm" data-a="hxUnlink">فصل هذا الجهاز</button>'
      : '<div class="ucard"><div class="row"><div><label>عنوان المحطة (Cloudflare Worker)</label><input id="hx_relay" dir="ltr" placeholder="https://hissati.example.workers.dev" value="' + esc(relay) + '"></div><div><label>مفتاح التسجيل (REG_KEY)</label><input id="hx_key" dir="ltr" type="password" autocomplete="off" value="' + esc(d.regKey || '') + '"></div><div><label>اسمك كما يراه العميل</label><input id="hx_name" value="' + esc(st.name || BR().specialist || firstName() || '') + '"></div></div>'
      + '<p><button data-a="hxReg">ربط هذا الجهاز بالمحطة</button></p>' + (HX.err ? '<div class="warn">' + esc(HX.err) + '</div>' : '') + '<p class="small">لا محطة بعد؟ اتبع «worker/relay/DEPLOY_AR.md» (حساب Cloudflare مجاني، 10 دقائق) ثم الصق العنوان والمفتاح هنا.' + (admin ? ' عند الربط يُحفظ العنوان والمفتاح في إعداداتك ويصلان المستخدمين مع «تصدير نسخة المستخدمين» التالي فيربطون أجهزتهم بضغطة.' : '') + '</p></div>');
}
// ---------- 2.88 أسئلة الدعوة: يرى الأخصائي الاستبيان الذي سيصل العميل أول ما يفتح «زنها»، فيحذف ويُرجع ويضيف لهذه الدعوة وحدها، ثم يعتمد ويولّد الرابط.
// الصيغة نفسها التي يرسلها «استبيان زنها» (إخفاء hide وأسئلة مخصّصة في قسم custom) فتفهمها نسخ «زنها» الحالية والقديمة بلا تغيير في المحطة.
var HXQ_KEEP = ['safe', 'cond', 'allg', 'meds'];      // أسئلة السلامة والصحة: تُحذف بعد تأكيد (قرار المالك 2026-12-12)؛ الأساسية جداً (lock) وحدها ثابتة لأن الحسابات عليها
var HXQ_PV = [['tailor', 'مسار التفصيل (حصص، خطة تلقائية)'], ['ex', 'نظام الحصص: استبيانك وخطتك بيدك'], ['g', 'نظام الجرامات (الرياضيون)']];
function hxCanAuto() { var r = String(hxDef().relay || '').trim().replace(/\/+$/, ''); return HX.loaded === true && hxUrlOk(r); }
function hxQStart(pv) { pv = pv === 'g' || pv === 'ex' ? pv : 'tailor'; HX.q = { pv: pv, ok: 0, spec: JSON.parse(JSON.stringify(pv === 'g' ? hxForm('g') : HForms.exSpec((eff().forms || {}).ex))) }; }
function hxQFixed(q) { return !!q.lock; }
function hxQCount(sp) { var n = 0; (sp.steps || []).forEach(function (s) { if (!s.hide) s.q.forEach(function (q) { if (!q.hide) n++; }); }); return n; }
function hxQEditor() {
  var q = HX.q, sp = q.spec, TY = {}; HForms.TYPES.forEach(function (t) { TY[t[0]] = t[1]; });
  var secs = sp.steps.map(function (s, si) {
    if (s.hide || !s.q.length) return '';
    var on = s.q.filter(function (x) { return !x.hide; }).length;
    return '<details class="hxqs" data-hxqs="' + si + '"' + ((q.open || {})[si] != null ? (q.open[si] ? ' open' : '') : si === 0 || s.custom ? ' open' : '') + '><summary><b>' + esc(s.t) + '</b> <small class="num">' + on + ' / ' + s.q.length + '</small></summary><ul>' + s.q.map(function (x, qi) {
      var fx = hxQFixed(x), tag = x.lock ? 'أساسي' : HXQ_KEEP.indexOf(x.id) >= 0 ? 'سلامة' : x.b ? 'من ملف العميل' : x.ix ? 'الملف المتكامل' : (TY[x.type] || 'سؤال');
      var btn = fx ? '<span class="hxqlock" title="لا يُحذف من الدعوة">🔒</span>' : '<button class="sec sm" data-a="hxQDel" data-v="' + si + ',' + qi + '" aria-label="' + (x.hide ? 'إرجاع السؤال' : 'حذف السؤال') + '">' + (x.hide ? '↺ إرجاع' : '✕ حذف') + '</button>';
      return '<li class="hxqq' + (x.hide ? ' off' : '') + '"><span>' + esc(x.label) + ' <small class="hxqt">' + tag + '</small></span>' + btn + '</li>';
    }).join('') + '</ul></details>';
  }).join('');
  return '<div class="ucard hxq"><h3>أسئلة الاستبيان الذي سيصل العميل</h3><p class="small">هذه الأسئلة يراها العميل أول ما يفتح «زنها». احذف ما لا تحتاجه أو أضف سؤالاً، ثم اعتمد وولّد الرابط. التعديل لهذه الدعوة فقط ولا يغيّر «استبيان زنها» في الإعدادات. البيانات الأساسية 🔒 ثابتة لأن الحسابات تعتمد عليها.</p>'
    + '<div class="row"><div><label for="hxq_pv">نظام الخطة</label><select id="hxq_pv" data-hxq="pv">' + HXQ_PV.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === q.pv ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></div>'
    + secs
    + '<div class="hxqadd"><b>أضف سؤالاً</b><div class="row"><div><label for="hxq_l">نص السؤال</label><input id="hxq_l" maxlength="160" placeholder="مثال: ما الوجبة التي يصعب عليك الالتزام بها؟"></div><div><label for="hxq_t">نوع الإجابة</label><select id="hxq_t">' + HForms.TYPES.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('') + '</select></div><div><label for="hxq_o">الخيارات (للاختيار فقط، افصل بفاصلة)</label><input id="hxq_o" maxlength="400" placeholder="نعم، لا، أحياناً"></div></div><button class="sec" data-a="hxQAdd">＋ أضف السؤال</button></div>'
    + '<p class="two"><button data-a="hxQOk">اعتمد الأسئلة (<span class="num">' + hxQCount(sp) + '</span> سؤالاً)</button><button class="sec" data-a="hxQCancel">إلغاء</button></p></div>';
}
function hxQSum() { var q = HX.q; return '<div class="ok hxqok">✓ الأسئلة معتمدة: <b class="num">' + hxQCount(q.spec) + '</b> سؤالاً • ' + esc((HXQ_PV.filter(function (o) { return o[0] === q.pv; })[0] || [])[1] || '') + ' <button class="sec sm" data-a="hxQEdit">✎ تعديل الأسئلة</button></div>'; }
// 2.88 مكان الدعوة في «＋ عميل جديد»: محرر الأسئلة أولاً، ثم بيانات الدعوة وزر «توليد الرابط»
function hxQFlow() { if (!HX.form) return ''; if (HX.q && !HX.q.ok) return hxQEditor(); return (HX.q ? hxQSum() : '') + hxInvForm(); }
document.addEventListener('toggle', function (e) { var t = e.target, k = t && t.getAttribute && t.getAttribute('data-hxqs'); if (k != null && HX.q) { HX.q.open = HX.q.open || {}; HX.q.open[k] = t.open ? 1 : 0; } }, true);      // القسم المفتوح يبقى مفتوحاً بعد الحذف أو الإضافة
document.addEventListener('change', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-hxq') === 'pv' && HX.q) { var l = HX.q.spec.steps.filter(function (s) { return s.custom && s.id === 'inv_x'; })[0]; hxQStart(t.value); if (l) HX.q.spec.steps.push(l); main(); } });
function hxInvForm(pre) {
  // 0.60: تُملأ مسبقاً من ملف العميل حين تُفتح من تبويب «زنها» أو «تصدير وإرسال»
  pre = pre || HX.pre || {}; var qv = HX.q && HX.q.ok ? HX.q.pv : '';
  return '<div class="ucard hxform"><h3>دعوة عميل إلى «زنها»</h3><div class="row"><div><label>اسم العميل</label><input id="hxi_l" maxlength="80" placeholder="مثال: سارة أحمد" value="' + esc(pre.l || '') + '"></div><div><label>جوال العميل (للواتساب)</label><input id="hxi_p" type="tel" inputmode="tel" dir="ltr" placeholder="05xxxxxxxx" value="' + esc(pre.p || '') + '"></div><div><label>نظام الخطة</label><select id="hxi_s" title="مسار العميل"' + (qv ? ' disabled' : '') + '><option value="tailor">مسار التفصيل: يعبّئ العميل بياناته فتتولد الخطة تلقائياً</option><option value="g"' + (qv === 'g' ? ' selected' : '') + '>مسار الجرامات (الرياضيون)</option><option value="ex"' + (qv === 'ex' || (!qv && HX.cform) ? ' selected' : '') + '>حدّد بنفسك: استبيانك وخطتك بيدك</option></select>' + (qv ? '<small class="small">يتغيّر من «✎ تعديل الأسئلة»</small>' : '') + '</div><div><label>صلاحية الرابط</label><select id="hxi_d">' + HX_DAYS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === 7 ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div></div>'
    + '<div class="row"><div><label>ربط بعميل موجود</label><select id="hxi_c"><option value="">عميل جديد (يُنشأ عند اعتماد طلبه)</option>' + S.clients.filter(function (q) { return !q.hx; }).map(function (q) { return '<option value="' + esc(q.code) + '"' + (pre.cl === q.code ? ' selected' : '') + '>' + esc(q.name || q.code) + ' (' + esc(q.code) + ')</option>'; }).join('') + '</select></div><div><label>طريقة دخول العميل</label><select id="hxi_m"><option value="link">رابط على واتساب</option><option value="cred"' + (pre.m === 'cred' ? ' selected' : '') + '>اسم مستخدم وكلمة سر (بدل الرابط)</option></select></div><div><label>اسم المستخدم (اختياري)</label><input id="hxi_u" dir="ltr" autocomplete="off" maxlength="30" placeholder="يُولَّد تلقائياً إن تُرك فارغاً" value="' + esc(pre.u || '') + '"></div><div><label>كلمة السر (اختياري)</label><input id="hxi_pw" dir="ltr" autocomplete="off" maxlength="40" placeholder="تُولَّد قوية تلقائياً (موصى به)"></div></div><p class="small">باسم مستخدم وكلمة سر يدخل العميل «زنها» مباشرة دون رابط. كلمة السر تُغلِّف الدعوة على جهازك ولا تراها المحطة، ويُنصح بتركها تُولَّد تلقائياً.</p>'
    + '<p class="two"><button data-a="hxInvMake">' + (qv ? 'توليد الرابط' : 'إنشاء الرابط') + '</button><button class="sec" data-a="hxInvForm">إلغاء</button></p></div>';
}
function hxInvCard(h, v) {
  var exp = v.exp * 1000 < Date.now();
  return '<div class="ucard hxinv' + (exp ? ' exp' : '') + '"><b>' + esc(v.label) + '</b> <small>' + (v.phone ? '<span dir="ltr">' + esc(v.phone) + '</span> • ' : '') + (exp ? 'انتهت صلاحيته' : 'صالح حتى ' + new Date(v.exp * 1000).toLocaleDateString('ar')) + ' • ' + (v.sys === 'g' ? 'نظام الجرامات' : 'نظام الحصص') + ' • لم يُفتح بعد</small>'
    + (exp ? '' : (v.cu ? '<div class="hxlink" dir="ltr">👤 ' + esc(v.cu) + ' &nbsp; 🔑 ' + esc(v.cp) + '</div><p class="small">يدخل العميل من ' + esc(hxRelay()) + ' ← «لديّ اسم مستخدم وكلمة سر».</p>' : '<div class="hxlink" dir="ltr">' + esc(hxLink(v)) + '</div>') + '<p class="two"><a class="btn" href="' + esc(hxWa(v)) + '" target="_blank" rel="noopener" data-hxwa="1">💬 إرسال على واتساب</a><button class="sec" data-a="hxCopy" data-v="' + h + '">' + (v.cu ? 'نسخ البيانات' : 'نسخ الرابط') + '</button>' + (v.cu ? '' : '<button class="sec" data-a="hxCopyTr" data-v="' + h + '" title="للأخصائي: يتخطى المقدمة ويعبّئ بيانات تجريبية">🧪 رابط تجربة سريعة</button>') + '<button class="sec" data-a="hxInvDel" data-v="' + h + '">إلغاء الدعوة</button></p>')
    + (exp ? '<button class="sec sm" data-a="hxInvDel" data-v="' + h + '">حذف</button>' : '') + '</div>';
}
function hxReqCard(q) {
  var p = q.intake || {}, ml = function (o) { return ['B', 'L', 'D', 'S'].reduce(function (a, k) { return a.concat((o || {})[k] || []); }, []); }, food = p.food || {}, lv = Object.keys(food).filter(function (f) { return food[f] === 'love'; }), no = Object.keys(food).filter(function (f) { return food[f] === 'no'; });
  var act = (D.settings.activity[+p.act] || [''])[0], goal = (D.settings.goals[+p.goal] || [''])[0], bmi = p.weight && p.height ? (p.weight / Math.pow(p.height / 100, 2)).toFixed(1) : '—';
  var qa = hxQA(p), qaH = qa.length ? '<dt>إجابات الاستبيان</dt><dd>' + qa.map(function (x) { return '<div><b>' + esc(x[0]) + ':</b> ' + esc(x[1]) + '</div>'; }).join('') + '</dd>' : '';
  var qz = q.quiz, qpk = qz && qz.pick && window.RL && RL.idx && RL.plan(qz.pick); if (qz) qaH += '<dt>اختيار النظام</dt><dd class="hxqz">📲 ' + (qpk ? 'اختار من البنك: <b>' + esc(RL.label(qpk)) + '</b>' : 'أجاب الأسئلة وترك الاختيار لك') + '<br><small>بعد الاعتماد: «📗 اختر خطة جاهزة» يعرض اختياره مع الخطط الأنسب له</small></dd>';
  if (p.sys === 'g' && q.st !== 'join') {
    var tr = (p.sched || []).map(function (x, i) { return x && x.type && x.type !== 'راحة' ? D.days[i] + ': ' + x.type + (x.min ? ' ' + x.min + 'د' : '') + (x.time ? ' ' + x.time : '') : ''; }).filter(Boolean);
    return '<div class="ucard hxreq' + (q.st === 'changes' ? ' wait' : '') + '"><div class="hxrh"><span class="cav">' + esc(initial(p.name)) + '</span><div><b>' + esc(p.name) + '</b><small>' + (q.st === 'changes' ? 'طلبتَ تعديلاً — بانتظار العميل' : 'طلب جديد ' + hxAgo(q.at)) + ' • نظام الجرامات • دعوة «' + esc(q.label) + '»</small></div></div>'
      + '<dl class="hxkv"><dt>الجوال</dt><dd dir="ltr">' + esc(p.phone) + '</dd><dt>الجنس والعمر</dt><dd>' + esc(p.sex) + ' • ' + esc(p.age) + ' سنة</dd><dt>الوزن والطول</dt><dd>' + esc(p.weight) + ' كجم • ' + esc(p.height) + ' سم • BMI ' + bmi + (p.bf ? ' • دهون ' + esc(p.bf) + '%' : '') + '</dd>'
      + '<dt>الرياضة والهدف</dt><dd>' + (esc(p.sport) || '—') + ' • ' + (esc(p.gphase) || '—') + '</dd><dt>التدريب</dt><dd>' + (esc(tr.join(' • ')) || 'لا تدريب') + '</dd>'
      + '<dt>الحالة الصحية</dt><dd>' + (esc((p.cond || []).concat(p.allg || []).join('، ')) || 'لا حالات ولا حساسية') + '</dd>' + (p.meds ? '<dt>الأدوية</dt><dd>' + esc(p.meds) + '</dd>' : '') + (p.supp ? '<dt>المكملات</dt><dd>' + esc(p.supp) + '</dd>' : '') + (p.notes ? '<dt>ملاحظات</dt><dd>' + esc(p.notes) + '</dd>' : '')
      + '<dt>أصناف يحبها</dt><dd>' + (esc(lv.join('، ')) || '—') + '</dd><dt>لا يحبها</dt><dd>' + (esc(no.join('، ')) || '—') + '</dd><dt>يومه</dt><dd>' + esc(p.nmeals || 5) + ' وجبات • ' + esc(p.wake || '') + '–' + esc(p.sleep || '') + '</dd>' + qaH + '</dl>'
      + (q.st === 'new' ? '<p class="two"><button data-a="hxOk" data-v="' + q.cid + '">✓ اعتماد كعميل جديد (نظام الجرامات)</button><button class="sec" data-a="hxChg" data-v="' + q.cid + '">طلب تعديل</button><button class="sec" data-a="hxRej" data-v="' + q.cid + '">رفض</button></p>' : '') + hxMini(q) + '</div>';
  }
  if (q.st === 'join') return '<div class="ucard hxreq wait"><b>' + esc(q.label) + '</b> <small>فتح الرابط وأنشأ حسابه ' + hxAgo(q.at) + ' — يكمل التسجيل الآن…</small>' + hxMini(q) + '</div>';
  return '<div class="ucard hxreq' + (q.st === 'changes' ? ' wait' : '') + '"><div class="hxrh"><span class="cav">' + esc(initial(p.name)) + '</span><div><b>' + esc(p.name) + '</b><small>' + (q.st === 'changes' ? 'طلبتَ تعديلاً — بانتظار العميل' : 'طلب جديد ' + hxAgo(q.at)) + ' • دعوة «' + esc(q.label) + '»</small></div></div>'
    + safetyBanner(hxSafety(p)) + '<dl class="hxkv"><dt>الجوال</dt><dd dir="ltr">' + esc(p.phone) + '</dd><dt>الجنس والعمر</dt><dd>' + esc(p.sex) + ' • ' + esc(p.age) + ' سنة</dd><dt>الوزن والطول</dt><dd>' + esc(p.weight) + ' كجم • ' + esc(p.height) + ' سم • BMI ' + bmi + '</dd><dt>النشاط والهدف</dt><dd>' + esc(act) + ' • ' + esc(goal) + '</dd>'
    + '<dt>الحالة الصحية</dt><dd>' + (esc((p.cond || []).concat(p.allg || []).join('، ')) || 'لا حالات ولا حساسية') + '</dd>' + (p.meds ? '<dt>الأدوية</dt><dd>' + esc(p.meds) + '</dd>' : '') + (p.notes ? '<dt>ملاحظات</dt><dd>' + esc(p.notes) + '</dd>' : '')
    + '<dt>وجبات يحبها</dt><dd>' + (esc(ml(p.like).join('، ')) || '—') + '</dd><dt>وجبات لا يريدها</dt><dd>' + (esc(ml(p.nope).join('، ')) || '—') + '</dd><dt>أصناف يحبها</dt><dd>' + (esc(lv.join('، ')) || '—') + '</dd><dt>لا يحبها</dt><dd>' + (esc(no.join('، ')) || '—') + '</dd>'
    + '<dt>يومه</dt><dd>' + esc(p.nmeals || 5) + ' وجبات • ' + esc(p.wake || '') + '–' + esc(p.sleep || '') + '</dd>' + qaH + '</dl>'
    + (q.st === 'new' ? '<p class="two"><button data-a="hxOk" data-v="' + q.cid + '">✓ اعتماد كعميل جديد</button><button class="sec" data-a="hxChg" data-v="' + q.cid + '">طلب تعديل</button><button class="sec" data-a="hxRej" data-v="' + q.cid + '">رفض</button></p>' : '') + hxMini(q) + '</div>';
}
function hxMini(q) {                                                // محادثة قبل الاعتماد
  if (!(q.msgs || []).length) return '';
  return '<details class="hxmini"' + (q.unread ? ' open' : '') + '><summary>💬 رسائل (' + q.msgs.length + ')' + (q.unread ? ' <em class="hxnb">' + q.unread + '</em>' : '') + '</summary>' + hxThread(q.msgs) + '<div class="hxcomp"><textarea data-hxr="' + q.cid + '" rows="1" placeholder="ردّك…"></textarea><button class="sm" data-a="hxReqMsg" data-v="' + q.cid + '">إرسال</button></div></details>';
}
function hxDelIn(msgs, p, o) { var m = (msgs || []).filter(function (q) { return q.from === 'c' && q.ts === p.ts && !q.del; })[0]; if (!m) return; m.del = 1; m.t = ''; delete m.vo; delete m.doc; delete m.ctx; if (o.unread) o.unread--; }   // 1.09 حذف العميل لرسالته
function hxVo(m, p) { var v = p.vo && window.HXV && HXV.clean(p.vo); if (v) m.vo = v; var dc = p.doc && window.HXD && HXD.clean(p.doc); if (dc) { m.doc = dc; if (p.pic) m.pic = 1; if (p.fl) m.fl = 1; } if (/^[a-z]\d{2}$/.test(String(p.sk || ''))) m.sk = String(p.sk); else if (window.HXSK && HXSK.okImg(p.ski)) m.ski = p.ski; return m; }   // 1.08 رسالة صوتية واردة
function hxThread(msgs) {
  return '<div class="hxthread">' + (msgs || []).map(function (m) { return '<div class="hxb' + (m.from === 'd' ? ' me' : '') + '">' + (m.ctx ? '<small class="hxcx">بخصوص: ' + esc(m.ctx) + '</small>' : '') + (m.del ? '<i>🚫 حُذفت هذه الرسالة</i>' : m.ski ? '<img class="hxsk" src="' + m.ski + '" alt="ملصق">' : m.sk && window.HXST && HXST[m.sk] ? '<img class="hxsk" src="' + HXST[m.sk][2] + '" alt="' + esc(HXST[m.sk][1]) + '">' : m.vo && window.HXV ? HXV.html(m.vo) : m.doc && window.HXD ? (function (h) { return m.pic || m.fl ? h.replace('<b>🔬 فحص طبي</b>', m.fl ? '<b>📄 مستند</b>' : '<b>📷 صورة</b>') : h; })(HXD.html(m.doc, typeof lb7Btns === 'function' ? lb7Btns(m) : '')) : esc(m.t)) + '<small>' + new Date(m.ts).toLocaleString('ar', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }) + (m.from === 'd' ? (m.read ? ' ✓✓' : ' ✓') : '') + '</small></div>'; }).join('') + '</div>';
}
// 0.60: تبويب «زنها» ظاهر لكل عميل — لغير المرتبط حالة فارغة تشرح ما سيحصل عليه، وزر دعوة واحد يؤدي إلى مسار الدعوة نفسه
function hxEmptyTab(c) {
  var nm = String(c.name || '').trim(), on = hxOn(), open = HX.cform === c.code, made = HX.made && HX.madeFor === c.code && HX.st && HX.st.inv[HX.made];
  return '<div class="hxtab hxempty"><div class="ucard"><h3>عميلك لم يتصل بـ«زنها» بعد</h3><ul class="hxprev">'
    + '<li><span aria-hidden="true">📱</span> يرى خطته على جواله ويبدّل الأصناف</li><li><span aria-hidden="true">✅</span> يسجّل يومه في 30 ثانية ويصلك الالتزام</li><li><span aria-hidden="true">💬</span> تراسله وتتابع وزنه</li></ul>'
    + (made ? '' : '<p><button data-a="hxInvC">ادعُ ' + esc(nm || 'العميل') + ' إلى زنها</button></p>')
    + (open && !on ? '<div class="warn">لإرسال الدعوة اربط هذا الجهاز بمحطة «زنها» أولاً، ثم عد إلى هنا. <button class="sec sm" data-a="hxv">افتح «طلبات زنها»</button></div>' : '')
    + '</div>' + (open && on && !made ? hxInvForm({ l: nm, p: c.phone || '', s: c.kind === 'athlete' ? 'g' : 'ex' }) : '') + (made ? hxInvCard(HX.made, made).replace('hxinv', 'hxinv made') : '') + '</div>';
}
function hxPage() {
  if (HX.loaded !== true) return '<p class="small">جارٍ التحميل…</p>';
  if (!hxOn()) return '<h2>📲 «زنها»</h2>' + hxSetPage();
  var st = HX.st, reqs = Object.keys(st.reqs).map(function (k) { return st.reqs[k]; }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); }), inv = Object.keys(st.inv).filter(function (h) { return !st.inv[h].used; });
  var linked = S.clients.filter(function (c) { return c.hx; }).sort(function (a, b) { return ((b.hx.unread || 0) - (a.hx.unread || 0)) || ((b.updated || 0) - (a.updated || 0)); });
  return '<div class="hxpage"><div class="hxtop"><h2>📲 طلبات «زنها»</h2><p class="two"><button data-a="hxInvForm">+ دعوة عميل</button><button class="sec" data-a="hxCheck">↻ تحقق الآن</button></p></div>'
    + hxNotifRow(true) + '<p class="small">آخر تحقق: ' + hxAgo(HX.last) + ' • يُتحقق تلقائياً كل دقيقة أثناء فتح «زنها Pro»' + (HX.err ? ' • <span style="color:#c0392b">' + esc(HX.err) + '</span>' : '') + '</p>'
    + (HX.form ? hxInvForm() : '') + (HX.made ? hxInvCard(HX.made, st.inv[HX.made] || {}).replace('hxinv', 'hxinv made') : '')
    + '<h3>طلبات العملاء (' + reqs.length + ')</h3>' + (reqs.map(hxReqCard).join('') || '<p class="small">لا طلبات الآن. ادعُ عميلاً برابط، وحين يكمل تسجيله يظهر طلبه هنا لتعتمده.</p>')
    + (inv.length ? '<h3>دعوات لم تُفتح (' + inv.length + ')</h3>' + inv.filter(function (h) { return h !== HX.made; }).map(function (h) { return hxInvCard(h, st.inv[h]); }).join('') : '')
    + (linked.length ? '<h3>عملاء على «زنها» (' + linked.length + ')</h3><div class="hxlinked">' + linked.map(function (c) { var t = hxToday(c); return '<div class="cl" data-a="hxOpen" data-v="' + c.code + '"><span class="cav">' + esc(initial(c.name)) + '</span><b>' + esc(c.name) + (c.hx.unread || c.hx.health ? ' <em class="hxnb">' + ((c.hx.unread || 0) + (c.hx.health ? 1 : 0)) + '</em>' : '') + '</b><small>' + c.code + ' • ' + (c.hx.planV ? 'الخطة v' + c.hx.planV : 'لم تُرسل خطة') + (t ? ' • اليوم ' + t + '%' : '') + '</small></div>'; }).join('') + '</div>' : '')
    + '</div>';
}
var HX_OFF = { sweets: 'حلويات', out: 'أكل من الخارج', extra: 'وجبة زيادة', drinks: 'مشروبات محلّاة', sym: 'تعب أو أعراض', change: 'يريد تعديل النظام' };
function hxOff(o) { var r = {}; if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { if (HX_OFF[k]) r[k] = 1; }); return r; }
function hxWalk(h) { h = h || {}; var a = []; if (+h.walkMin) a.push(+h.walkMin + ' دقيقة'); if (+h.steps && !HX_HB.steps) a.push(+h.steps + ' خطوة'); if (+h.walkM) a.push(+h.walkM + ' متر'); return a.length ? '🚶 ' + a.join(' • ') : ''; }
function hxToday(c) { var d = new Date(), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), l = (c.hx.logs || {})[k]; return l && l.n ? Math.round(l.done / l.n * 100) : 0; }
// ---- 0.90: المتابعة اليومية المفصّلة: خطة اليوم صنفاً صنفاً (عمله / لم يعمله / بدّله)، والماء بالأكواب، والعادات، وما خرج به عن النظام
// 1.15 م0: مصدر واحد لخطة العميل. الأولوية كما كانت في hxSnapOf: الخطة الخام المستوردة ← مكتبة الأنظمة ← الخطط الجاهزة ← المحرك/الرياضي
function planOf(c) {
  var none = { src: '', has: false, label: 'لا خطة بعد', kcal: 0, at: 0, snap: function () { return null; } }; if (!c) return none;
  if (c.rawSnap) return { src: 'raw', has: true, label: '📥 خطة مستوردة', kcal: 0, at: c.updated || 0, snap: function () { return JSON.parse(JSON.stringify(c.rawSnap)); } };
  if (c.planSrc === 'plib' && c.plib && window.PL) return { src: 'plib', has: true, label: '📗 ' + (c.plib.name || '') + (c.plib.vname ? ' — ' + c.plib.vname : ''), kcal: +c.plib.kcal || 0, at: c.plib.at || 0, snap: function () { return PL.toHissati(c); } };
  if (c.planSrc === 'ready' && c.ready && c.readyDoc && window.RL) return { src: 'ready', has: true, label: '📗 ' + (c.ready.label || ''), kcal: 0, at: c.ready.at || 0, snap: function () { return RL.toHissati(c.readyDoc, RL.plan(c.ready.id)); } };
  if (c.plan) { var ath = c.kind === 'athlete', t = c.plan.targets; return { src: ath ? 'athlete' : 'engine', has: true, label: (ath ? '🏋 خطة الرياضي' : '⚙ خطة المحرك') + (t && t.kcal ? ' ' + Math.round(t.kcal) + ' سعرة' : ''), kcal: t && t.kcal ? Math.round(t.kcal) : 0, at: c.plan.generated ? Date.parse(c.plan.generated) || 0 : 0, snap: function () { return ath ? hxSnapG(c) : hxSnap(c); } }; }
  return none;
}
window.planOf = planOf;      // للاختبارات
function hxSlim(sn) { return { water: +sn.water || 0, days: (sn.days || []).map(function (d) { return { water: +d.water || 0, slots: (d.slots || []).map(function (q) { return { n: q.name || '', t: q.time || '', l: (q.lines || []).map(function (l) { return String(l[2] || l[1] || ''); }) }; }) }; }) }; }
function hxSnapOf(c) {
  var x = c.hx; if (x.snap && x.snap.days) return x.snap; HX.snapC = HX.snapC || {}; var key = c.code + ':' + (x.planV || 0) + ':' + (c.updated || 0); if (HX.snapC[key] !== undefined) return HX.snapC[key];
  var sn = null; try { var po = planOf(c); sn = po.has ? po.snap() : null; sn = sn ? hxSlim(sn) : null; } catch (e) { sn = null; }
  return (HX.snapC[key] = sn);
}
function hxDayDetail(c, k, l) {
  var x = c.hx, sp = hxSnapOf(c), h = '', done = 0, miss = 0, ck = l.ck || {}, sw = l.sw || {}, nt = l.note || {}, sk = l.skip || {};
  if (sp && sp.days.length) {
    var day = sp.days[(+l.dow || 0) % sp.days.length];
    h += day.slots.map(function (q, si) {
      var rows = q.l.map(function (t, li) { var key = si + '_' + li, on = !!ck[key]; if (sk[si]) return '<li class="sk"><span>⤼</span>' + esc(t) + '</li>'; if (on) done++; else miss++; return '<li class="' + (on ? 'ok' : 'no') + '"><span>' + (on ? '✓' : '✗') + '</span>' + esc(sw[key] ? sw[key] : t) + (sw[key] ? ' <small>⇄ بدل: ' + esc(t) + '</small>' : '') + '</li>'; }).join('');
      var n1 = q.l.filter(function (t, li) { return ck[si + '_' + li]; }).length;
      return '<div class="hxdm"><div class="hxdmh"><b>' + esc(q.n) + '</b>' + (q.t ? '<small>' + esc(q.t) + '</small>' : '') + '<span class="hxdc ' + (sk[si] ? 'sk' : n1 === q.l.length ? 'ok' : n1 ? 'pt' : 'no') + '">' + (sk[si] ? 'تخطّى الوجبة' : n1 + ' من ' + q.l.length) + '</span></div><ul>' + rows + '</ul>' + (nt[si] ? '<p class="hxdn">✎ ملاحظته: ' + esc(nt[si]) + '</p>' : '') + '</div>';
    }).join('');
    var wt = (day.water || sp.water || 0), cupsT = wt ? Math.max(4, Math.min(16, Math.round(wt / 0.25))) : 0, cups = +l.water || 0;
    h += '<div class="hxdm"><div class="hxdmh"><b>💧 الماء</b><span class="hxdc ' + (cupsT && cups >= cupsT ? 'ok' : cups ? 'pt' : 'no') + '">' + cups + (cupsT ? ' من ' + cupsT : '') + ' كوباً</span></div><p class="hxcups">' + Array.from({ length: Math.max(cupsT, Math.min(cups, 20)) }, function (_, i) { return '<i class="' + (i < cups ? 'on' : '') + '"></i>'; }).join('') + '</p><p class="small">' + (cups * 0.25).toFixed(2).replace(/\.?0+$/, '') + ' لتر' + (wt ? ' من ' + wt + ' لتر مطلوبة' : '') + '</p></div>';
  } else h += '<p class="small">تفاصيل الأصناف تظهر بعد إرسال الخطة إلى «زنها».</p>';
  var hb = l.h || {}, hs = (l.hs || []).filter(function (q) { return q !== 'water'; }), hl = hs.concat(Object.keys(hb).filter(function (q) { return hs.indexOf(q) < 0 && HX_HB[q]; })).map(function (q) {
    var d = HX_HB[q]; if (!d) return ''; var v = hb[q], has = v != null, okv = false, tx = ''; try { okv = has && d[2](v); tx = has ? d[1](v) : ''; } catch (e) { }
    return '<li class="' + (okv ? 'ok' : 'no') + '"><span>' + (okv ? '✓' : '✗') + '</span>' + d[0] + ' ' + esc(tx || 'لم يسجّلها') + '</li>';
  }).join('');
  var wk = hxWalk(hb); if (hl || wk) h += '<div class="hxdm"><div class="hxdmh"><b>العادات والحركة</b></div><ul>' + hl + (wk ? '<li class="ok"><span>✓</span>' + esc(wk) + '</li>' : '') + '</ul></div>';
  var of = Object.keys(l.off || {}).map(function (q) { return HX_OFF[q] || q; }); if (of.length || l.offT) h += '<div class="hxdm warnb"><div class="hxdmh"><b>⚠ خرج عن النظام</b></div><p>' + esc(of.join('، ')) + (l.offT ? ' — ' + esc(l.offT) : '') + '</p></div>';
  var foot = (l.sub ? 'أرسل تسجيل اليوم ✓' : 'لم يرسل تسجيل اليوم بعد') + (l.ts ? ' • آخر تحديث ' + hxAgo(l.ts) : '') + (l.pv && x.planV && l.pv !== x.planV ? ' • سُجّل على إصدار خطة سابق (v' + l.pv + ')، والأصناف المعروضة من الخطة الحالية' : '');
  return '<details class="hxdd"><summary>تفاصيل اليوم' + (sp && sp.days.length ? ': عمل ' + done + ' ولم يعمل ' + miss : '') + '</summary>' + h + '<p class="small">' + esc(foot) + '</p></details>';
}
// 0.94: أجزاء «زنها» في ملف العميل موزّعة على أماكنها الجديدة (cfile_ui.js): الربط ووضع «يوم واحد في كل مرة» في «الملف ← ربط زنها»،
// والمتابعة اليومية والوزن والتفضيلات في «المتابعة»، وإرسال الخطة زر في رأس الملف، والمحادثة في «شات زنها». المحتوى والمنطق كما هما.
function hxHasPlan(c) { return planOf(c).has; }
function hxLastLine() { return '<p class="small hxlast">آخر تحقق ' + hxAgo(HX.last) + ' <button class="sec sm" data-a="hxCheck">↻ تحقق الآن</button></p>'; }
function hxLinkCard(c) {
  var x = c.hx, ath = c.kind === 'athlete';
  return '<div class="ucard hxlinkc"><div class="hxtop"><h3>ربط «زنها» <small>مرتبط منذ ' + new Date(x.since || Date.now()).toLocaleDateString('ar') + ' • آخر تحقق ' + hxAgo(HX.last) + '</small></h3><button class="sec sm" data-a="hxCheck">↻ تحقق الآن</button></div>'
    + (!hxHasPlan(c) ? '<p class="small">ولّد الخطة (من البنك أو جديدة) من تبويب «الخطة»، ثم أرسلها بزر «أرسل الخطة إلى زنها» أعلى الملف.</p>' : '<p>' + (x.planV ? 'آخر خطة أُرسلت: v' + x.planV + ' ' + hxAgo(x.sentAt) + '.' : 'لم تُرسل خطة بعد.') + ' <span class="small">الإرسال من زر «أرسل الخطة إلى زنها» أعلى الملف.</span></p><p class="small">' + (ath ? 'تصل الخطة بالجرامات لكل يوم (حسب نوع التدريب) مع ماكروز كل وجبة وبدائل كل صنف بجرامات تعادل الماكرو الرئيسي.' : 'تصل الخطة بكل أيامها ووجباتها مع بدائل كل صنف من نفس المجموعة.') + ' ما لا يحبه العميل يُستبدل تلقائياً في جواله.</p>')
    + '</div>';
}
function hxGateCard(c) { var x = c.hx; return '<div class="ucard hxgate"><label class="chk"><input type="checkbox" data-hxgate ' + (x.gate ? 'checked' : '') + '> يوم واحد في كل مرة</label><p class="small">يرى العميل جدول يومه فقط. جدول الغد يُفتح بعد أن يرسل «تسجيل اليوم»، أو تلقائياً الساعة <select data-hxgateh>' + [9, 10, 12, 14, 16].map(function (h) { return '<option value="' + h + '"' + ((x.gateH || 12) === h ? ' selected' : '') + '>' + h + ':00</option>'; }).join('') + '</select> إن نسي (فلا يبقى بلا جدول). عدّل الخطة وأعد إرسالها متى شئت: يرى الجديد في يومه التالي.</p></div>'; }
function hxHealthWarn(c) { var x = c && c.hx; if (!x) return ''; return x.health ? '<div class="warn">🩺 يطلب العميل تعديل حالته الصحية إلى: <b>' + (esc(x.health.cond.concat(x.health.allg).join('، ')) || 'لا حالات') + '</b>' + (x.health.note ? ' — ' + esc(x.health.note) : '') + '<p class="two"><button class="sm" data-a="hxHealthOk">اعتماد وتحديث ملفه</button><button class="sec sm" data-a="hxHealthNo">رفض</button></p></div>' : ''; }
function hxAdh7(c) {      // 1.99: الالتزام آخر 7 أيام (ما سجّله العميل فقط) — [النسبة، عدد الأيام المسجّلة]
  var L = (c.hx && c.hx.logs) || {}, s = 0, n = 0, t = new Date(); t.setHours(12, 0, 0, 0);
  for (var i = 0; i < 7; i++) { var d = new Date(t.getTime() - i * 864e5), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), l = L[k]; if (l && l.n) { s += l.done / l.n; n++; } }
  return [n ? Math.round(s / n * 100) : null, n];
}
function hxDay199(c) {      // 1.99: أعلى «المتابعة اليومية»: الالتزام آخر 7 أيام ومتوسط النوم (كان النوم في «نظرة عامة» والالتزام في «الحضور»)
  var a = hxAdh7(c), sl = typeof sl174Card === 'function' ? sl174Card(c) : '';
  return '<div class="day199"><section class="ucard d199adh" aria-labelledby="d199h"><h3 id="d199h">📈 الالتزام آخر 7 أيام</h3><p class="d199v"><b>' + (a[0] == null ? '—' : a[0] + '%') + '</b><small>' + (a[1] ? 'من ' + a[1] + ' أيام سجّلها العميل' : 'لم يسجّل العميل أياماً هذا الأسبوع') + '</small></p></section>' + sl + '</div>';
}
function hxDayCards(c) {                                           // المتابعة اليومية + الوزن + التفضيلات (كانت في تبويب «زنها»)
  var x = c.hx, logs = x.logs || {}, days = Object.keys(logs).sort().reverse().slice(0, 7), w = (x.weights || []).slice(-8);
  var adh = days.map(function (k) {
    var l = logs[k], pct = l.n ? Math.round(l.done / l.n * 100) : 0, extra = [];
    Object.keys(l.sw || {}).forEach(function (q) { extra.push('⇄ ' + l.sw[q]); }); Object.keys(l.note || {}).forEach(function (q) { extra.push('✎ ' + l.note[q]); }); Object.keys(l.skip || {}).forEach(function (q) { extra.push('⤼ تخطّى وجبة ' + (+q + 1)); });
    var hb = hxHabits(l); if (hb) extra.unshift(hb);
    if (l.pl && l.pl.n) extra.push('📝 تخطيط اليوم: ' + l.pl.d + ' من ' + l.pl.n + ' أهداف');
    var wk = hxWalk(l.h); if (wk) extra.unshift(wk); var of = Object.keys(l.off || {}).map(function (q) { return HX_OFF[q] || q; }); if (of.length || l.offT) extra.push('⚠ خارج النظام: ' + of.join('، ') + (l.offT ? ' — ' + l.offT : ''));
    return '<div class="hxday"><b>' + esc((D.days[l.dow] || '') + ' ' + k.slice(5)) + '</b><span class="hxbar"><i style="width:' + pct + '%"></i></span><span>' + pct + '%' + (l.sub ? ' <em title="أرسل تسجيل اليوم">✓</em>' : '') + '</span><small>💧 ' + (l.water * 0.25).toFixed(2).replace(/\.?0+$/, '') + ' ل</small>' + (extra.length ? '<small class="hxex">' + esc(extra.join(' • ')) + '</small>' : '') + '</div>' + hxDayDetail(c, k, l);
  }).join('');
  return hxDay199(c) + '<div class="hxgrid"><div class="ucard hxdaily"><h3>المتابعة اليومية</h3>' + (adh || '<p class="small">لم يسجّل العميل متابعة بعد. يعلّم في «زنها» ما أكله بلمسة، ويكتب ما أضاف أو حذف.</p>') + '</div>'
    + '</div>';      /* 1.99: الوزن (بطاقة الوزن في «نظرة عامة») والتفضيلات (في «البيانات») خرجا من هنا */
}
// إعادة الرسم مع الإبقاء على ما يكتبه الأخصائي في صناديق الرد (الاستقبال الدوري لا يمسح رسالة قيد الكتابة)
function hxRe() { var keep = [].map.call(document.querySelectorAll('#hxMsg,[data-hxr]'), function (t) { return [t.id ? '#' + t.id : '[data-hxr="' + t.dataset.hxr + '"]', t.value, document.activeElement === t]; }); main(); keep.forEach(function (k) { var n = $(k[0]); if (n) { n.value = k[1]; if (k[2]) n.focus(); } }); }
// ---------- الإجراءات
function hxErr(e) { HX.err = e.message; toast('⚠ ' + e.message); main(); }
Object.assign(A, {
  hxQDel: function (v) { var p = String(v || '').split(','), s = HX.q && HX.q.spec.steps[+p[0]], x = s && s.q[+p[1]]; if (!x || hxQFixed(x)) return; if (s.custom && s.id === 'inv_x') s.q.splice(+p[1], 1); else if (x.hide) delete x.hide; else { if (HXQ_KEEP.indexOf(x.id) >= 0 && !confirm('هذا سؤال سلامة (' + x.label + '). حذفه يعني ألا يصلك من العميل، فاسأله عنه بنفسك قبل الخطة. أحذفه من هذه الدعوة؟')) return; x.hide = 1; } main(); },
  hxQAdd: function () {
    var l = (($('#hxq_l') || {}).value || '').trim(), t = ($('#hxq_t') || {}).value || 'text', o = (($('#hxq_o') || {}).value || '').split(/[،,\n]/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 20);
    if (!l) { toast('اكتب نص السؤال'); var i = $('#hxq_l'); if (i) i.focus(); return; }
    if ((t === 'one' || t === 'many') && o.length < 2) { toast('اكتب خيارين على الأقل، وافصل بينهما بفاصلة'); return; }
    var sp = HX.q.spec, s = sp.steps.filter(function (x) { return x.id === 'inv_x'; })[0]; if (!s) { s = { id: 'inv_x', t: 'أسئلة إضافية من أخصائيك', custom: 1, q: [] }; sp.steps.push(s); }
    if (s.q.length >= 15) { toast('يكفي 15 سؤالاً إضافياً في الدعوة الواحدة'); return; }
    var q = { id: HForms.uid('q_'), type: t, label: l.slice(0, 160), req: 0 }; if (t === 'one' || t === 'many') q.opts = o; s.q.push(q); main(); toast('✓ أُضيف السؤال');
  },
  hxQOk: function () { if (!HX.q) return; HX.q.ok = 1; main(); var i = $('#hxi_l'); if (i) i.focus(); },
  hxQEdit: function () { if (HX.q) HX.q.ok = 0; main(); },
  hxQCancel: function () { HX.q = null; HX.form = false; main(); },
  hxv: function () { S.view = 'hx'; S.cur = null; render(); if (hxOn()) hxPoll(); },
  hxOpen: function (v) { return A.pick(v).then(function () { S.tab = 'hx'; main(); }); },   // 0.94: يفتح «المتابعة اليومية» للمرتبط و«ربط زنها» لغيره (cfNorm)؛ الرسائل تُقرأ في «شات زنها»
  hxReg: function () {
    var relay = ($('#hx_relay').value || '').trim().replace(/\/+$/, ''), key = ($('#hx_key').value || '').trim(), name = ($('#hx_name').value || '').trim();
    if (!hxUrlOk(relay)) { toast('اكتب عنوان المحطة كاملاً ويبدأ بـ https://'); return; } if (!name) { toast('اكتب اسمك كما يراه العميل'); return; }
    HX.err = ''; toast('جارٍ الربط…');
    hxRegister(relay, key, name).then(function () {
      if (S.mode === 'admin') { S.settings.hx = { relay: relay, regKey: key }; saveSettings(); }
      main(); hxRail(); toast('✓ رُبط هذا الجهاز بالمحطة — يمكنك الآن دعوة العملاء إلى «زنها»');
    }).catch(hxErr);
  },
  hxNotif: function () { hxPushSetup(true).then(function (st) { toast(st === 'on' ? 'فُعّلت إشعارات «زنها» على هذا المتصفح ✓' : st === 'denied' ? 'الإشعارات محظورة من إعدادات المتصفح' : 'تعذّر تفعيل الإشعارات'); main(); }); },
  hxUnlink: function () { if (!confirm('فصل هذا الجهاز عن «زنها»؟ لن تصل رسائل العملاء المرتبطين إلى هذا الجهاز بعد الآن.')) return; if (HX.st.pushEp) hxFetch('POST', '/v1/push/unsub', { ep: HX.st.pushEp }, true).catch(function () { }); HX.st = { key: 'hx', relay: HX.st.relay, name: HX.st.name, cc: HX.st.cc, after: 0, inv: {}, reqs: {} }; clearInterval(HX.timer); hxSave(); main(); },
  hxCheck: function () { toast('جارٍ التحقق…'); hxPoll().then(function (n) { toast(HX.err ? '⚠ ' + HX.err : n ? 'وصل ' + n + ' جديد' : 'لا جديد'); main(); }); },
  hxRb: function (code) {                                          // 2.44 رابط استرجاع للعميل (جوال جديد): يفتح الاسترجاع 48 ساعة ومرة واحدة
    var c = S.clients.filter(function (x) { return x.code === code; })[0]; if (!c || !c.hx || !c.hx.bk || !c.hx.cid) return;
    if (!confirm('رابط استرجاع لـ«' + (c.name || c.hx.label || '') + '»\nابعته للعميل لو غيّر جواله أو ضاع منه: يفتحه على الجوال الجديد فترجع كل بياناته.\nصالح 48 ساعة ولمرة واحدة. ابعته للعميل نفسه بس.')) return;
    hxFetch('POST', '/v1/cbk/arm', { cid: c.hx.cid }, true).then(function () {
      var u = hxPub() + '/#rb=' + c.hx.cid + '.' + c.hx.bk.r + '.' + c.hx.bk.k, t = 'رابط استرجاع حسابك في «زنها» (افتحه على جوالك الجديد، صالح 48 ساعة ولمرة واحدة):\n' + u;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('اتنسخ رابط الاسترجاع — ابعته للعميل على واتساب'); }).catch(function () { prompt('انسخ رابط الاسترجاع:', u); });
      try { window.open('https://wa.me/' + (hxPhone(c.phone || (c.hx && c.hx.phone) || '') || '') + '?text=' + encodeURIComponent(t), '_blank', 'noopener'); } catch (e) { }
    }).catch(function (e) { toast(e.message || 'تعذّر'); });
  },
  hxCopyTr: function (h) { var v = HX.st.inv[h]; if (!v) return; var u = hxPub() + '/?tr=1#t=' + v.tok + '.' + v.fp; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('نُسخ رابط التجربة السريعة'); }).catch(function () { prompt('انسخ رابط التجربة:', u); }); },      // 1.16 وضع التجربة
  hxInvForm: function () { HX.form = !HX.form; HX.q = null; if (!HX.form) HX.pre = null; HX.made = null; main(); var i = $('#hxi_l'); if (i) i.focus(); },
  hxInvC: function () { var c = cur(); if (!c) return; HX.cform = HX.cform === c.code && !HX.made ? null : c.code; HX.made = null; HX.madeFor = null; S.tab = 'link'; main(); var i = $('#hxi_p'); if (i && !i.value) i.focus(); },
  hxSendOrInvite: function () { var c = cur(); if (!c) return; if (c.hx) { A.hxSendPlan(); return; } HX.cform = c.code; HX.made = null; HX.madeFor = null; S.tab = 'link'; main(); window.scrollTo(0, 0); toast('«' + (c.name || 'العميل') + '» لم يتصل بـ«زنها» بعد — أرسل له الدعوة أولاً'); },
  hxSendNew: function () {
    var c = cur(); if (!c) return; if (c.hx) { A.hxSendPlan(); return; }
    var why = hxPlanBlock(c); if (why) { toast('⛔ لا تُرسل الخطة: ' + why); return; }
    if (!hxOn()) { toast('اربط هذا الجهاز بمحطة «زنها» أولاً (الإعدادات ← زنها)، ثم ارجع لهنا'); return; }
    var old = Object.keys(HX.st.inv).filter(function (h) { var v = HX.st.inv[h]; return v.cl === c.code && !v.used; });
    Promise.all(old.map(function (h) { return hxFetch('POST', '/v1/invites/revoke', { h: h }, true).catch(function () { }).then(function () { delete HX.st.inv[h]; }); }))
      .then(function () { return hxInvite(String(c.name || 'العميل').slice(0, 80), c.phone || '', 14, c.kind === 'athlete' ? 'g' : 'ex', 'custom', hxPre(c)); })
      .then(function (inv) { var h = Object.keys(HX.st.inv).filter(function (q) { return HX.st.inv[q] === inv; })[0]; inv.cl = c.code; inv.auto = 1; HX.made = h; HX.madeFor = c.code; return hxSave().then(function () { main(); toast('✓ رابط جديد بخطة «' + (c.name || 'العميل') + '» — ابعته على واتساب'); }); })
      .catch(hxErr);
  },
  hxInvMake: function () {
    var l = ($('#hxi_l').value || '').trim(), ph = ($('#hxi_p').value || '').trim(), d = +$('#hxi_d').value || 7, pv = ($('#hxi_s') || {}).value, sy = pv === 'g' ? 'g' : 'ex', pth = pv === 'tailor' ? 'tailor' : 'custom';
    if (!l) { toast('اكتب اسم العميل'); return; }
    var fc = S.view === 'client' && cur() && S.tab === 'link' && !cur().hx ? cur().code : null;
    var link = ($('#hxi_c') || {}).value || '', lc = link && S.clients.filter(function (q) { return q.code === link; })[0]; if (lc && lc.kind === 'athlete') sy = 'g';
    var cred = ($('#hxi_m') || {}).value === 'cred', un = (($('#hxi_u') || {}).value || '').trim().toLowerCase(), pw = (($('#hxi_pw') || {}).value || '').trim();
    if (cred) { if (un && !/^[a-z0-9._-]{3,30}$/.test(un)) { toast('اسم المستخدم: 3 إلى 30 حرفاً إنجليزياً صغيراً أو أرقاماً أو . _ -'); return; } if (pw && (pw.length < 10 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw))) { toast('كلمة السر: 10 أحرف على الأقل وفيها حروف وأرقام'); return; } }
    var qf = HX.q && HX.q.ok ? HX.q.spec : null; if (qf && (qf.sys === 'g') !== (sy === 'g')) { toast('العميل المختار على نظام الجرامات — غيّر «نظام الخطة» من «✎ تعديل الأسئلة»'); return; }
    hxInvite(l, ph, d, sy, pth, hxPre(lc || (fc && cur())), qf).then(function (inv) { HX.q = null;
      var h = Object.keys(HX.st.inv).filter(function (q) { return HX.st.inv[q] === inv; })[0]; if (lc) inv.cl = lc.code; if (!cred) { HX.form = false; HX.made = h; HX.madeFor = fc; if (fc) HX.cform = null; main(); toast('✓ جاهز — أرسل الرابط على واتساب أو انسخه'); return; }
      return hxCredMake(h, inv, un, pw).then(function () { HX.form = false; HX.pre = null; HX.made = h; HX.madeFor = fc; if (fc) HX.cform = null; main(); toast('✓ جاهز — أرسل اسم المستخدم وكلمة السر'); }).catch(function (e) { return hxFetch('POST', '/v1/invites/revoke', { h: h }, true).catch(function () { }).then(function () { delete HX.st.inv[h]; return hxSave(); }).then(function () { throw e; }); });
    }).catch(hxErr);
  },
  hxCopy: function (h) { var v = HX.st.inv[h]; if (!v) return; var t = hxWaText(v); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('نُسخت الرسالة مع الرابط'); }).catch(function () { prompt('انسخ الرابط:', hxLink(v)); }); },
  hxInvDel: function (h) { if (!confirm('إلغاء هذه الدعوة؟ لن يعمل الرابط بعد الآن.')) return; hxFetch('POST', '/v1/invites/revoke', { h: h }, true).catch(function () { }).then(function () { delete HX.st.inv[h]; if (HX.made === h) HX.made = null; return hxSave(); }).then(main); },
  hxOk: function (cid) { hxApprove(cid).catch(hxErr); },
  hxChg: function (cid) {
    var q = HX.st.reqs[cid], m = prompt('ما الذي تريد من العميل تعديله؟ (تصله الرسالة في «زنها»)', 'أرجو كتابة جرعة الدواء ووقت تناوله'); if (!m) return;
    hxSendTo(cid, q.encPub, HX.st.inv[q.h].tok, { t: 'status', st: 'changes', msg: m.slice(0, 500) }).then(function () { q.st = 'changes'; q.msgs = (q.msgs || []).concat([{ from: 'd', t: m, ts: Date.now() }]); return hxSave(); }).then(function () { main(); toast('أُرسل طلب التعديل'); }).catch(hxErr);
  },
  hxRej: function (cid) {
    var q = HX.st.reqs[cid]; if (!confirm('رفض طلب «' + ((q.intake || {}).name || q.label) + '»؟ يُحذف من المحطة ولا يستطيع المراسلة.')) return;
    hxSendTo(cid, q.encPub, HX.st.inv[q.h].tok, { t: 'status', st: 'rejected' }).catch(function () { }).then(function () { return hxFetch('POST', '/v1/clients/remove', { cid: cid }, true).catch(function () { }); })
      .then(function () { delete HX.st.reqs[cid]; delete HX.st.inv[q.h]; return hxSave(); }).then(main);
  },
  hxReqMsg: function (cid) {
    var q = HX.st.reqs[cid], ta = document.querySelector('[data-hxr="' + cid + '"]'), t = ta && ta.value.trim(); if (!t) return;
    var ts = Date.now(); hxSendTo(cid, q.encPub, HX.st.inv[q.h].tok, { t: 'msg', text: t.slice(0, 2000), ts: ts }).then(function () { q.msgs = (q.msgs || []).concat([{ from: 'd', t: t, ts: ts }]); q.unread = 0; return hxSave(); }).then(main).catch(hxErr);
  },
  hxSendPlan: function () {
    var c = cur(), po = planOf(c), rd = po.src === 'ready', pb = po.src === 'plib'; if (c && !c.hx && po.has) { A.hxSendNew(); return; } if (!c || !c.hx || !po.has) return; var snap;
    if (c.kind !== 'athlete' && po.src === 'engine') { try { if (E.targets(ec(c), D).lowBlock) { toast('⛔ السعرات اليدوية أقل من الحد الآمن: أكّدها في ملف العميل قبل الإرسال'); return; } } catch (e) { } }      // 1.18 قرار المالك: مانع إلا بتأكيد صريح
    if (po.src === 'athlete' && typeof athVal === 'function') { var vv = athVal(c); if (vv && !vv.canSend) { toast('⛔ لا تُرسل الخطة: ' + vv.blocking[0].msg + (vv.blocking.length > 1 ? ' (+' + (vv.blocking.length - 1) + ')' : '')); return; } }      // 2.89: خطة الجرامات الفارغة أو المتقادمة أو بأصناف ممنوعة لا تصل العميل
    try { snap = po.snap(); } catch (e) { toast('تعذّر تجهيز الخطة: ' + e.message); return; }
    var v = (c.hx.planV || 0) + 1; toast('جارٍ الإرسال…');
    if (c.work) snap.work = c.work; if (c.shop) snap.shop = c.shop; if (S.settings && (S.settings.exlib || []).length) snap.lib = S.settings.exlib; snap.gate = c.hx.gate ? { on: 1, hour: c.hx.gateH || 12 } : null; snap.wm = (c.name || '') + ' • ' + (c.code || '');
    hxSend(c, { t: 'plan', v: v, plan: snap, note: '' }).then(function () { c.hx.planV = v; c.hx.sentAt = Date.now(); try { c.hx.snap = hxSlim(snap); c.hx.snap.v = v; } catch (e) { } if (rd) c.ready.sentV = v; if (pb) c.plib.sentV = v; persist(c); main(); toast('✓ وصلت الخطة v' + v + ' إلى «زنها» مع إشعار للعميل'); }).catch(hxErr);
  },
  hxSendMsg: function () {
    var c = cur(), ta = $('#hxMsg'), t = ta && ta.value.trim(); if (!c || !t) return;
    var ts = Date.now(); hxSend(c, { t: 'msg', text: t.slice(0, 2000), ts: ts }).then(function () { c.hx.msgs = (c.hx.msgs || []).concat([{ from: 'd', t: t, ts: ts }]); c.hx.unread = 0; persist(c); main(); var n = $('#hxMsg'); if (n) n.focus(); }).catch(hxErr);
  },
  hxRead: function () {
    var c = cur(); if (!c || !c.hx || !c.hx.unread) return; c.hx.unread = 0; persist(c); hxRail();
    var last = (c.hx.msgs || []).filter(function (m) { return m.from === 'c'; }).slice(-1)[0]; if (last) hxSend(c, { t: 'read', upTo: last.ts }).catch(function () { });
  },
  hxHealthOk: function () {
    var c = cur(), h = c.hx.health; c.conditions = h.cond.slice(); c.allergens = h.allg.filter(function (k) { return D.allergens.some(function (a) { return a.label === k; }); });
    hxSend(c, { t: 'health', ok: 1, cond: c.conditions, allg: c.allergens }).then(function () { delete c.hx.health; persist(c); main(); toast('✓ حُدّثت الحالة الصحية — أعد توليد الخطة وأرسلها'); }).catch(hxErr);
  },
  hxHealthNo: function () { var c = cur(); hxSend(c, { t: 'health', ok: 0 }).catch(function () { }).then(function () { delete c.hx.health; persist(c); main(); }); }
});
document.addEventListener('change', function (e) {
  var t = e.target; if (!t.dataset || !t.dataset.hx || !HX.st) return;
  if (t.dataset.hx === 'cc') HX.st.cc = t.value.replace(/\D/g, '') || '966'; else if (t.dataset.hx === 'name' && t.value.trim()) HX.st.name = t.value.trim().slice(0, 80);
  hxSave(); if (t.dataset.hx === 'name' && hxOn()) hxFetch('POST', '/v1/register', { sigPub: HX.st.ident.sigPub, encPub: HX.st.ident.encPub, name: HX.st.name, regKey: hxDef().regKey || '' }, true).catch(function () { });
});
document.addEventListener('keydown', function (e) { var t = e.target; if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && t && (t.id === 'hxMsg' || (t.dataset && t.dataset.hxr))) { e.preventDefault(); if (t.id === 'hxMsg') A.hxSendMsg(); else A.hxReqMsg(t.dataset.hxr); } });
(function (f) { render = function () { var r = f.apply(this, arguments); if (!HX.loaded && DB) { HX.loaded = 'loading'; hxLoad().then(function () { hxRail(); hxAuto(); if (S.view === 'hx' || S.view === 'settings') main(); }); } else hxRail(); return r; }; })(render);
(function (f) { main0 = function () { if (S.view === 'hx') { $('main').innerHTML = hxPage(); return; } return f.apply(this, arguments); }; })(main0);

// ---- 0.51: «يوم واحد في كل مرة» لكل عميل — يُرسل فوراً إلى «زنها» ومع كل خطة
document.addEventListener('change', function (e) {
  var t = e.target, c = typeof cur === 'function' && cur(); if (!c || !c.hx || !(t.hasAttribute('data-hxgate') || t.hasAttribute('data-hxgateh'))) return;
  if (t.hasAttribute('data-hxgate')) c.hx.gate = t.checked; else c.hx.gateH = +t.value || 12;
  persist(c); hxSend(c, { t: 'gate', on: !!c.hx.gate, hour: c.hx.gateH || 12 }).then(function () { toast(c.hx.gate ? '📅 «يوم واحد في كل مرة» مفعّل لـ ' + (c.name || '') : 'أُلغي «يوم واحد في كل مرة»'); }).catch(hxErr);
});
