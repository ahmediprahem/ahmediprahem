// ================= 2.06: نظام التدريب — المرحلة D: محرك القواعد والمخطِّط الذكي (docs/training_audit_A_AR.md §5.3–5.5)
// محرك القواعد محلي بلا شبكة ويعمل على المسودة (c.workDraft). المخطِّط: خانات من قالب ثابت ← مرشّحون حقيقيون من المكتبة ← AI يختار معرّفاً من مرشّحي كل خانة (المحطة: tplan)
// ← ما لم يختره AI يُكمَل بالقواعد ← المسودة ← محرك القواعد ← اعتماد الأخصائي (إلزامي، في tbOk). لا جرعات تُكتب تلقائياً: جدول الجرعات أدناه مسودة بانتظار اعتماد المالك.
// ---------- جدول الجرعات (مسودة من ACSM، غير معتمد — قرار سريري للمالك؛ لا يُكتب في البرنامج، ويظهر تنبيهاً معلوماتياً فقط ما دام TB_RX_OK = false)
// المراجع: ACSM Position Stand «Progression Models in Resistance Training for Healthy Adults» (Med Sci Sports Exerc 2009;41(3):687–708)، وACSM's Guidelines for Exercise Testing and Prescription (الطبعة 11).
var TB_RX_OK = false;
var TB_RX = {
  sets: { beg: [1, 3], int: [2, 4], adv: [3, 6] },
  reps: { gain: [6, 12], str: [1, 6], strBeg: [8, 12], end: [10, 25], fit: [8, 15], loss: [8, 15], keep: [8, 15] },
  rest: { gain: [60, 180], str: [120, 300], end: [30, 90], fit: [60, 180], loss: [60, 180], keep: [60, 180] }
};
var TB_PUSH = { chest: 1, shoulders: 1, triceps: 1 }, TB_PULL = { back: 1, biceps: 1 }, TB_LEGS = { quads: 1, hamstrings: 1, glutes: 1, calves: 1 }, TB_LN = { beg: 1, int: 2, adv: 3 };
function tbSide(g) { return TB_PUSH[g] ? 'push' : TB_PULL[g] ? 'pull' : TB_LEGS[g] ? 'legs' : g === 'core' ? 'core' : ''; }
function tbReps(r) { r = String(r || '').trim(); if (/ث|د|ثانية|دقيقة|sec|min|s$/i.test(r)) return null; var m = /^(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?$/.exec(r.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })); return m ? [+m[1], +(m[2] || m[1])] : null; }
function tbEstMin(d) { var s = 0; d.ex.forEach(function (e) { var n = +e.sets || 0; s += n * (45 + (+e.restS || 0)); }); return Math.round(s / 60); }      // تقدير تشغيلي تقريبي: 45 ث عمل لكل مجموعة + الراحة المكتوبة
function tbHealth(c) {      // ما سجّله الأخصائي أو العميل من حالات صحية وحمل/رضاعة — لا يُرسَل لأي AI، ويستلزم مراجعة الأخصائي
  var h = [].concat(c.conditions || []), cq = (c.hx && c.hx.intake && c.hx.intake.cq) || {};
  if (/نعم|yes|true|^1$/i.test(String(cq.preg || ''))) h.push('حمل أو رضاعة'); return h.filter(Boolean);
}
// ---------- محرك القواعد: [{s:'er'|'wn'|'in', t, di?}] — er يمنع الاعتماد، wn تنبيه، in معلومة
function tbRules(w, c) {
  var R = [], days = w.days.filter(function (d) { return d.kind !== 'rest'; }), lv = TB_LN[w.lvl] || 0, eq = w.eqp || [], cnt = { push: 0, pull: 0, legs: 0, core: 0 }, strength = 0;
  var add = function (s, t, di) { R.push({ s: s, t: t, di: di }); };
  var hl = tbHealth(c); if (hl.length && !w.hAck) add('er', 'لدى العميل حالات صحية مسجّلة (' + hl.join('، ') + '). راجع كل تمرين معها ثم أكّد المراجعة.');
  days.forEach(function (d) {
    var di = w.days.indexOf(d), dn = '«' + TB_DN[d.d] + '»';
    d.ex.forEach(function (e) {
      var nm = '«' + (e.n || '') + '» (' + TB_DN[d.d] + ')';
      if (e.src && !/^wger:\d{1,6}$/.test(e.src)) add('er', nm + ': معرّف غير صالح من المكتبة.', di);
      if (!e.src) add('in', nm + ': تمرين مكتوب يدوياً (ليس من المكتبة) فلا تُفحص معداته ومستواه.', di);
      if (e.ze && e.ze.length && eq.length) { var need = e.ze.filter(function (x) { return x !== 'noeq'; }), ok = !need.length || need.some(function (x) { return eq.indexOf(x) >= 0; }); if (!ok) add('wn', nm + ': يحتاج ' + need.map(function (x) { return tbLbl(TB_ET, x); }).join(' أو ') + '، وليست ضمن المعدات المتاحة.', di); }
      if (e.zp && e.zp.length && w.place && e.zp.indexOf(w.place) < 0) add('wn', nm + ': لا يناسب مكان التمرين (' + tbLbl(TB_PL, w.place) + ').', di);
      if (lv && TB_LN[e.zl] > lv) add('wn', nm + ': مستواه «' + tbLbl(TB_L, e.zl) + '» أعلى من مستوى البرنامج.', di);
      if (e.src && e.za === 0) add('in', nm + ': لا بديل أسهل أو أصعب له في المكتبة.', di);
      var sd = tbSide(e.g); if (sd) { cnt[sd]++; if (sd !== 'core') strength++; }
      // الجرعات: مقارنة بالمسودة (معلومة فقط حتى يعتمد المالك الجدول)
      if (w.goal && w.goal !== 'mob' && (e.sets != null || e.reps || e.restS != null)) {
        var sv = TB_RX_OK ? 'wn' : 'in', tag = TB_RX_OK ? '' : ' (نطاق مسودة ACSM غير معتمد)', S = TB_RX.sets[w.lvl], rp = tbReps(e.reps), RR = w.goal === 'str' && w.lvl === 'beg' ? TB_RX.reps.strBeg : TB_RX.reps[w.goal], RS = TB_RX.rest[w.goal];
        if (S && e.sets != null && (e.sets < S[0] || e.sets > S[1])) add(sv, nm + ': ' + e.sets + ' مجموعات، والنطاق ' + S[0] + '–' + S[1] + tag + '.', di);
        if (RR && rp && (rp[0] < RR[0] || rp[1] > RR[1])) add(sv, nm + ': التكرارات ' + e.reps + '، والنطاق ' + RR[0] + '–' + RR[1] + tag + '.', di);
        if (RS && e.restS != null && e.restS !== '' && (e.restS < RS[0] || e.restS > RS[1])) add(sv, nm + ': الراحة ' + e.restS + ' ث، والنطاق ' + RS[0] + '–' + RS[1] + ' ث' + tag + '.', di);
      }
    });
    var mn = +w.min || 0, est = tbEstMin(d); if (mn && est > mn) add('wn', dn + ': الحصة تحتاج نحو ' + est + ' دقيقة (تقدير تقريبي) وتتجاوز ' + mn + ' دقيقة.', di);
  });
  // التوازن الأسبوعي بين الدفع والسحب والأرجل (لبرامج القوة)
  if (w.goal !== 'mob' && strength >= 4) { var miss = [['push', 'الدفع (صدر/أكتاف/ترايسبس)'], ['pull', 'السحب (ظهر/بايسبس)'], ['legs', 'الأرجل']].filter(function (x) { return !cnt[x[0]]; }); if (miss.length) add('wn', 'الأسبوع بلا تمارين ' + miss.map(function (x) { return x[1]; }).join(' ولا ') + '.'); }
  // نفس المجموعة العضلية بتمرينين أو أكثر في يومين متتاليين
  var gd = {}; days.forEach(function (d) { var m = {}; d.ex.forEach(function (e) { if (e.g) m[e.g] = (m[e.g] || 0) + 1; }); gd[d.d] = m; });
  days.forEach(function (d) { var nx = (d.d + 1) % 7, a = gd[d.d], b = gd[nx]; if (!b) return; Object.keys(a).forEach(function (g) { if (a[g] >= 2 && b[g] >= 2) add('wn', '«' + tbLbl(TB_G, g) + '» بتمرينين أو أكثر في يومين متتاليين (' + TB_DN[d.d] + ' و' + TB_DN[nx] + '). تأكد من كفاية الاستشفاء.', w.days.indexOf(d)); }); });
  R.cnt = cnt; return R;
}
tbCheck = (function (f) { return function (w) { var r = f.apply(this, arguments), c = cur(); if (c && w) tbRules(w, c).forEach(function (x) { if (x.s === 'er') r.er.push(x.t); }); return r; }; })(tbCheck);
function tbRulesHtml(c, w) {
  var R = tbRules(w, c), ic = { er: '⛔', wn: '⚠', in: 'ℹ' }, ord = { er: 0, wn: 1, in: 2 }, cnt = R.cnt, hl = tbHealth(c);
  var L = R.slice().sort(function (a, b) { return ord[a.s] - ord[b.s]; }), nw = L.filter(function (x) { return x.s !== 'in'; }).length;
  var h = '<section class="tbrk" id="tbrk"><h4>فحص القواعد <small>' + (nw ? nw + ' للمراجعة' : '✓ لا ملاحظات مانعة') + '</small></h4>'
    + '<p class="small tbbal">التوزيع الأسبوعي: دفع ' + cnt.push + ' • سحب ' + cnt.pull + ' • أرجل ' + cnt.legs + ' • جذع ' + cnt.core + w.days.map(function (d) { return d.ex.length ? ' • ' + TB_DN[d.d] + ' ≈ ' + tbEstMin(d) + ' د' : ''; }).join('') + '</p>';
  if (L.length) h += '<ul>' + L.slice(0, 14).map(function (x) { return '<li class="' + x.s + '">' + ic[x.s] + ' ' + esc(x.t) + '</li>'; }).join('') + (L.length > 14 ? '<li class="in">… و' + (L.length - 14) + ' أخرى</li>' : '') + '</ul>';
  if (hl.length) h += '<label class="tbck tbhack"><input type="checkbox" data-tbha="1"' + (w.hAck ? ' checked' : '') + '> راجعت البرنامج مع حالات العميل الصحية (' + esc(hl.join('، ')) + ')</label>';
  if (!TB_RX_OK) h += '<p class="small tbrx">نطاقات الجرعات المعروضة مسودة من ACSM (2009، والإرشادات ط11) بانتظار اعتماد المالك، ولا تُكتب في البرنامج تلقائياً.</p>';
  return h + '</section>';
}
function tbRk() { var el = document.getElementById('tbrk'), c = cur(), w = c && tbDraft(c); if (el && w) el.outerHTML = tbRulesHtml(c, w); }
// ---------- المخطِّط: قوالب الخانات (ثابتة ومعلنة) ← مرشّحون ← AI أو القواعد
var TB_TPL = {
  full: { n: 'الجسم كاملاً', g: ['quads', 'chest', 'back', 'hamstrings', 'shoulders', 'core', 'glutes', 'biceps'] },
  upper: { n: 'الجزء العلوي', g: ['chest', 'back', 'shoulders', 'back', 'biceps', 'triceps', 'core', 'chest'] },
  lower: { n: 'الجزء السفلي', g: ['quads', 'hamstrings', 'glutes', 'calves', 'core', 'quads', 'glutes', 'core'] },
  push: { n: 'دفع', g: ['chest', 'shoulders', 'triceps', 'chest', 'shoulders', 'core', 'triceps', 'core'] },
  pull: { n: 'سحب', g: ['back', 'back', 'biceps', 'shoulders', 'core', 'biceps', 'back', 'core'] },
  legs: { n: 'أرجل', g: ['quads', 'hamstrings', 'glutes', 'calves', 'core', 'quads', 'hamstrings', 'core'] },
  mob: { n: 'حركة وإطالة', g: ['back', 'hamstrings', 'shoulders', 'quads', 'glutes', 'chest', 'calves', 'core'] }
};
function tbSplit(n, goal) {
  if (goal === 'mob') { var m = []; for (var i = 0; i < n; i++) m.push('mob'); return m; }
  if (n <= 3) { var f = []; for (var j = 0; j < n; j++) f.push('full'); return f; }
  if (n === 4) return ['upper', 'lower', 'upper', 'lower'];
  var p = ['push', 'pull', 'legs'], o = []; for (var k = 0; k < n; k++) o.push(p[k % 3]); return o;
}
function tbSlots(w, d, tk) { var T = TB_TPL[tk], n = +w.min ? Math.max(3, Math.min(8, Math.floor(+w.min / 8))) : 6, g = T.g.slice(0, n), s = []; if ((w.goal === 'loss' || w.goal === 'end') && tk !== 'mob') { g = ['cardio'].concat(g.slice(0, n - 1)); } g.forEach(function (x, i) { s.push({ key: 'd' + d.d + 's' + i, g: x }); }); return s; }
function tbFits(w, x) {
  var z = x.z || {}; if (!z.l) return false; if (w.lvl && TB_LN[z.l] > TB_LN[w.lvl]) return false; if (w.place && (z.p || []).indexOf(w.place) < 0) return false;
  var eq = w.eqp || []; if (eq.length) { var need = (z.e || []).filter(function (e) { return e !== 'noeq'; }); if (need.length && !need.some(function (e) { return eq.indexOf(e) >= 0; })) return false; }
  var t = z.t || []; if (w.goal === 'mob') return t.indexOf('mobility') >= 0 || t.indexOf('flex') >= 0; return true;
}
function tbCands(w, keys) {      // مرشّحون حقيقيون من المكتبة لكل مجموعة (طلب لكل مجموعة)، مفلترة بالمستوى والمكان والمعدات
  var P = {}, out = {}; keys.forEach(function (g) {
    var q = ['limit=40', 'media=img']; if (g === 'cardio') q.push('t=cardio'); else { q.push('g=' + g); if (w.goal === 'mob') q.push('t=' + (g === 'core' ? 'mobility' : 'flex')); else q.push('t=strength'); } if (w.place) q.push('pl=' + w.place);
    P[g] = hxFetch('GET', '/v1/ex/list?' + q.join('&')).then(function (j) { out[g] = (j.items || []).filter(function (x) { return tbFits(w, x); }).sort(function (a, b) { return ((b.z || {}).v === 1) - ((a.z || {}).v === 1) || (!!b.ar - !!a.ar) || (TB_LN[(b.z || {}).l] || 0) - (TB_LN[(a.z || {}).l] || 0); }).slice(0, 12); }, function () { out[g] = []; });
  });
  return Promise.all(Object.keys(P).map(function (k) { return P[k]; })).then(function () { return out; });
}
function tbEx(x, why, by) {
  var z = x.z || {}, lic = x.lic || {};
  return { n: tbName(x).slice(0, 80), en: String(x.n || '').slice(0, 60), src: 'wger:' + x.xid, img: x.th || '', g: (z.g || [])[0] || '', zl: z.l || '', zv: z.v === 1 ? 1 : 0, ze: (z.e || []).slice(0, 4), zp: (z.p || []).slice(0, 3), za: (z.ez || []).length + (z.hd || []).length ? 1 : 0,
    lic: { l: lic.l || '', a: tbAuthor(lic.a).slice(0, 60) }, sets: null, reps: '', restS: null, int: '', note: '', by: by, why: String(why || '').slice(0, 140) };
}
function tbFill(w, plan, C, ai) {      // تطبيق اختيارات AI، وإكمال ما لم يختره بالقواعد (الأقل استعمالاً في الأسبوع أولاً، بلا تكرار في اليوم)
  var used = {}, byId = {}; Object.keys(C).forEach(function (g) { C[g].forEach(function (x) { byId['wger:' + x.xid] = x; }); });
  w.days.forEach(function (d) { if (!plan[d.d]) d.ex.forEach(function (e) { used[e.src] = (used[e.src] || 0) + 1; }); });
  var nAi = 0, nRu = 0;
  w.days.forEach(function (d) {
    var P = plan[d.d]; if (!P) return; var A = (ai && ai[d.d]) || {}, inDay = {}, ex = [];
    P.slots.forEach(function (s) {
      var pk = A.picks && A.picks[s.key], x = pk && byId[pk.id], why;
      if (x && !inDay[pk.id]) { why = pk.why; nAi++; ex.push(tbEx(x, why, 'ai')); }
      else { var L = (C[s.g] || []).filter(function (y) { return !inDay['wger:' + y.xid]; }).sort(function (a, b) { return (used['wger:' + a.xid] || 0) - (used['wger:' + b.xid] || 0); }); x = L[0]; if (!x) return; nRu++; ex.push(tbEx(x, 'قواعد: ' + (s.g === 'cardio' ? 'كارديو' : tbLbl(TB_G, s.g)) + ' يناسب المستوى والمكان والمعدات', 'rules')); }
      var id = 'wger:' + x.xid; inDay[id] = 1; used[id] = (used[id] || 0) + 1;
    });
    d.ex = ex; d.name = (A.name || '').slice(0, 60) || TB_TPL[P.tk].n;
  });
  return { ai: nAi, rules: nRu };
}
function tbGen(only) {
  var c = cur(), w = c && tbDraft(c); if (!w || TB.gen) return;
  var miss = [!w.goal && 'الهدف', !w.lvl && 'المستوى', !w.place && 'المكان'].filter(Boolean); if (miss.length) { toast('اختر ' + miss.join(' و') + ' أولاً'); return; }
  var days = w.days.filter(function (d) { return d.kind !== 'rest'; }).sort(function (a, b) { return TB_DAYS.indexOf(a.d) - TB_DAYS.indexOf(b.d); }); if (!days.length) { toast('اختر أيام التمرين أولاً'); return; }
  var tks = tbSplit(days.length, w.goal), plan = {}; days.forEach(function (d, i) { if (only == null || w.days.indexOf(d) === only) plan[d.d] = { tk: tks[i], slots: tbSlots(w, d, tks[i]) }; });
  var tgt = Object.keys(plan).map(Number), had = w.days.some(function (d) { return tgt.indexOf(d.d) >= 0 && d.ex.length; });
  if (had && !confirm(only == null ? 'ستُستبدل تمارين كل الأيام باقتراح جديد. متابعة؟' : 'ستُستبدل تمارين هذا اليوم باقتراح جديد. متابعة؟')) return;
  var gs = {}; tgt.forEach(function (d) { plan[d].slots.forEach(function (s) { gs[s.g] = 1; }); });
  TB.gen = true; tbGenPaint();
  tbCands(w, Object.keys(gs)).then(function (C) {
    var req = { mode: 'tplan', prof: { goal: w.goal, lvl: w.lvl, place: w.place, eqp: w.eqp || [] }, days: tgt.map(function (d) { return { d: d, slots: plan[d].slots.map(function (s) { return { key: s.key, g: s.g, opts: (C[s.g] || []).map(function (x) { return { id: 'wger:' + x.xid, n: x.n, l: (x.z || {}).l }; }) }; }).filter(function (s) { return s.opts.length; }) }; }).filter(function (d) { return d.slots.length; }) };
    if (!req.days.length) return { C: C, ai: null, why: 'لا تمارين في المكتبة تناسب المستوى والمكان والمعدات المختارة' };
    var hs = window.DPApp && DPApp.HXA && DPApp.HXA.st(); if (!(hs && hs.st && hs.st.ident)) return { C: C, ai: null, why: 'اربط «زنها Pro» بالمحطة من الإعدادات ← زنها لاستعمال المساعد الذكي' };
    return Promise.resolve().then(function () { return hxFetch('POST', '/v1/ai/food', req, true); }).then(function (j) { var A = {}; (j.days || []).forEach(function (d) { var m = {}; (d.picks || []).forEach(function (p) { m[p.key] = p; }); A[d.d] = { name: d.name, picks: m }; }); return { C: C, ai: A }; }, function (e) { return { C: C, ai: null, why: e.message }; });
  }).then(function (r) {
    var c2 = cur(), w2 = c2 && tbDraft(c2); TB.gen = false; if (!w2 || c2 !== c) return;
    if (r.why && !Object.keys(r.C).some(function (g) { return r.C[g].length; })) { tbGenPaint(); toast(r.why); return; }
    var st = tbFill(w2, plan, r.C, r.ai); w2.by = st.ai ? 'ai' : 'rules'; w2.hAck = false; tbSave(c2, 1);
    toast(st.ai ? '✓ اقتراح جاهز: ' + st.ai + ' تمريناً بالمساعد الذكي' + (st.rules ? ' و' + st.rules + ' بالقواعد' : '') + '. راجعه واكتب الجرعات ثم اعتمد.' : '✓ اقتراح بالقواعد (' + st.rules + ' تمريناً)' + (r.why ? ' — المساعد الذكي غير متاح: ' + r.why : '') + '. راجعه واكتب الجرعات ثم اعتمد.');
  }).catch(function (e) { TB.gen = false; tbGenPaint(); toast(e.message || 'تعذّر الاقتراح'); });
}
function tbGenHtml(w) {
  return '<div class="tbgen" id="tbgen"><button data-a="tbGen"' + (TB.gen ? ' disabled' : '') + '>' + (TB.gen ? 'جارٍ الاقتراح…' : '✨ اقترح برنامجاً') + '</button>'
    + '<span class="small">من مكتبة التمارين حسب الهدف والمستوى والمكان والمعدات والأيام' + (+w.min ? ' ومدة الحصة' : '') + '. المساعد الذكي يختار من تمارين حقيقية فقط، ولا يصل شيء للعميل قبل اعتمادك. لا يُرسَل اسم العميل ولا حالته الصحية.</span></div>';
}
function tbGenPaint() { var el = document.getElementById('tbgen'), c = cur(), w = c && tbDraft(c); if (el && w) el.outerHTML = tbGenHtml(w); }
tbEditor = (function (f) { return function (c, w) {
  var h = f.apply(this, arguments);
  h = h.replace('<label>المكان<select data-tbw="place">', '<label>مدة الحصة (دقيقة)<input type="number" min="10" max="180" inputmode="numeric" data-tbw="min" value="' + esc(w.min || '') + '" placeholder="اختياري"></label><label>المكان<select data-tbw="place">');
  var i = h.indexOf('<section class="tbday">'); h = i < 0 ? h + tbGenHtml(w) : h.slice(0, i) + tbGenHtml(w) + h.slice(i);
  return h.replace(/(<button class="sec sm" data-a="tbLib" data-v="(\d+)">＋ أضف تمريناً من المكتبة<\/button>)/g, '<p class="two tbdb">$1<button class="sec sm" data-a="tbGenD" data-v="$2"' + (TB.gen ? ' disabled' : '') + '>↻ أعد توليد هذه الحصة</button></p>');
}; })(tbEditor);
tbCardHtml = (function (f) { return function (c) { var h = f.apply(this, arguments), w = tbDraft(c); return w ? h.replace('<div class="tbfoot">', tbRulesHtml(c, w) + '<div class="tbfoot">') : h; }; })(tbCardHtml);
tbExRow = (function (f) { return function (e) { var h = f.apply(this, arguments); return e.by === 'ai' || e.by === 'rules' ? h.replace('<small class="tbwhy">', '<small class="tbwhy"><span class="tbb ' + (e.by === 'ai' ? 'lt' : 'lt') + '">' + (e.by === 'ai' ? 'اقتراح المساعد' : 'اقتراح القواعد') + '</span> لماذا؟ ') : h; }; })(tbExRow);
Object.assign(A, {
  tbGen: function () { tbGen(null); },
  tbGenD: function (v) { tbGen(+v); }
});
document.addEventListener('change', function (e) { var t = e.target, c, w; if (t && t.hasAttribute && t.hasAttribute('data-tbha') && (c = cur()) && (w = tbDraft(c))) { w.hAck = !!t.checked; persist(c); main(); } });
document.addEventListener('input', function (e) { var t = e.target; if (!t || !t.getAttribute) return; if (t.hasAttribute('data-tbe') || t.getAttribute('data-tbw') === 'min') { clearTimeout(TB.rkt); TB.rkt = setTimeout(tbRk, 400); } });
