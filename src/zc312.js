// 3.14 «🩺 زنها كلينك» — دمج المرجع السريري الموسع V5 (cr300 · 100 حالة + المكملات) في نفس صفحة الملخص السريع.
// V5 اعتمده المالك 2026-12-17 (CR300_REF_OK = true و reviewed = true). الروابط مقفولة (CR300_LINKS_OK = false).
// لما البوابة مقفولة: صفحة زنها كلينك بترجع للـ13 ملخص سريع المعتمدين بس.
// قائمة واحدة: الـ13 حالة اللي ليها ملخص سريع (الملخص + المرجع الموسع تحته) + 87 حالة من المرجع الموسع.
var ZC_V3 = { dm2: 't2', ir: 'ir', thy: 'thy', htn: 'bp', lip: 'ldl', cvd: 'cad', ckd: 'ckd', gout: 'gout', masld: 'liver', ibs: 'ibs', celiac: 'cel', ida: 'iron', pcos: 'pcos' };
var ZC_V3X = {                                                      // الحالات الإضافية: المجموعة والأيقونة
  ob: ['السكر والأيض', '⚖️'], pre: ['السكر والأيض', '📈'], t1: ['السكر والأيض', '💉'], mets: ['السكر والأيض', '🧩'],
  tg: ['القلب والضغط', '🫀'], fh: ['القلب والضغط', '🧬'], hf: ['القلب والضغط', '💔'],
  stone: ['الكلى', '🪨'], hd: ['الكلى', '🩺'], capd: ['الكلى', '💧'],
  gerd: ['الكبد والهضم', '🔥'], gas: ['الكبد والهضم', '🔥'], ulcer: ['الكبد والهضم', '⭕'], hernia: ['الكبد والهضم', '⬆️'], const: ['الكبد والهضم', '🌿'], lac: ['الكبد والهضم', '🥛'],
  gp: ['الكبد والهضم', '⏳'], dump: ['الكبد والهضم', '⚡'], uc: ['الكبد والهضم', '🩹'], crohn: ['الكبد والهضم', '🩹'], div: ['الكبد والهضم', '🌀'], gall: ['الكبد والهضم', '🟡'],
  epi: ['الكبد والهضم', '🧪'], cp: ['الكبد والهضم', '🧪'], cir: ['الكبد والهضم', '🫁'],
  vd: ['الدم والفيتامينات', '☀️'], b12: ['الدم والفيتامينات', '💊'], fol: ['الدم والفيتامينات', '🥬'], hh: ['الدم والفيتامينات', '🧲'],
  hyper: ['الغدد والهرمونات', '🦋'], meno: ['الغدد والهرمونات', '🌙'],
  bone: ['العظام والعضلات', '🦴'], sarc: ['العظام والعضلات', '💪'], ra: ['العظام والعضلات', '🦴'],
  osa: ['التنفس والأعصاب', '😴'], copd: ['التنفس والأعصاب', '🫁'], pd: ['التنفس والأعصاب', '🧠'], ms: ['التنفس والأعصاب', '🧠'], dem: ['التنفس والأعصاب', '🧠'],
  milk: ['الحساسية', '🥛'],
  sg: ['الجراحات والفغرات', '✂️'], rygb: ['الجراحات والفغرات', '✂️'], ileo: ['الجراحات والفغرات', '✂️'], colo: ['الجراحات والفغرات', '✂️'], sbs: ['الجراحات والفغرات', '✂️'],
  sw: ['تغذية علاجية خاصة', '🥄'], mal: ['تغذية علاجية خاصة', '⚠️'],
  // V5: الأورام ومضاعفات العلاج + نقص المغذيات + حالات أخرى
  hnca: ['الأورام ومضاعفات العلاج', '🎗️'], esoca: ['الأورام ومضاعفات العلاج', '🎗️'], stca: ['الأورام ومضاعفات العلاج', '🎗️'], panca: ['الأورام ومضاعفات العلاج', '🎗️'], colca: ['الأورام ومضاعفات العلاج', '🎗️'],
  brca: ['الأورام ومضاعفات العلاج', '🎗️'], prca: ['الأورام ومضاعفات العلاج', '🎗️'], lungca: ['الأورام ومضاعفات العلاج', '🎗️'], ovca: ['الأورام ومضاعفات العلاج', '🎗️'], hsct: ['الأورام ومضاعفات العلاج', '🧫'],
  loss: ['الأورام ومضاعفات العلاج', '🍽️'], early: ['الأورام ومضاعفات العلاج', '🍽️'], cinv: ['الأورام ومضاعفات العلاج', '🤢'], sore: ['الأورام ومضاعفات العلاج', '👄'], dry: ['الأورام ومضاعفات العلاج', '💧'],
  taste: ['الأورام ومضاعفات العلاج', '👅'], diar: ['الأورام ومضاعفات العلاج', '🌀'], cache: ['الأورام ومضاعفات العلاج', '⚖️'], neutro: ['الأورام ومضاعفات العلاج', '🛡️'], fatigue: ['الأورام ومضاعفات العلاج', '🔋'],
  mgdef: ['نقص الفيتامينات والمعادن', '💊'], zndef: ['نقص الفيتامينات والمعادن', '💊'], b1def: ['نقص الفيتامينات والمعادن', '💊'], cdef: ['نقص الفيتامينات والمعادن', '🍊'], adef: ['نقص الفيتامينات والمعادن', '🥕'],
  edef: ['نقص الفيتامينات والمعادن', '💊'], kdef: ['نقص الفيتامينات والمعادن', '🥬'], cudef: ['نقص الفيتامينات والمعادن', '💊'], sedef: ['نقص الفيتامينات والمعادن', '💊'], idef: ['نقص الفيتامينات والمعادن', '🧂'],
  b6def: ['نقص الفيتامينات والمعادن', '💊'], b3def: ['نقص الفيتامينات والمعادن', '💊'],
  mig: ['التنفس والأعصاب', '🧠'], rls: ['التنفس والأعصاب', '🦵'], ruti: ['الكلى', '💧'], oa: ['العظام والعضلات', '🦴'], fd: ['الكبد والهضم', '🔥'],
  amd: ['حالات أخرى', '👁️'], pressure: ['تغذية علاجية خاصة', '🩹'], vegan: ['تغذية علاجية خاصة', '🌱']
};
var ZC_GORDER = ['السكر والأيض', 'القلب والضغط', 'الكلى', 'الكبد والهضم', 'الدم والفيتامينات', 'الغدد والهرمونات', 'العظام والعضلات', 'التنفس والأعصاب', 'نقص الفيتامينات والمعادن', 'الحساسية', 'الجراحات والفغرات', 'الأورام ومضاعفات العلاج', 'تغذية علاجية خاصة', 'حالات أخرى'];
function zcV3On() { return typeof cr300Ready === 'function' && cr300Ready(); }
function zcV3Ctx() { return zcClient() || { code: '', conditions: [], allergens: [] }; }
function zcV3Sel(id) { for (var k in ZC_V3) if (ZC_V3[k] === id) return k; return 'v3_' + id; }
function zcV3Extra() {
  if (!zcV3On()) return [];
  return cr300DB.filter(function (d) { return zcV3Sel(d.id).indexOf('v3_') === 0; }).map(function (d) {
    var g = ZC_V3X[d.id] || ['حالات أخرى', '📘'];
    return { id: 'v3_' + d.id, v3: d.id, n: d.title, en: d.titleEn, sum: String(d.focus || ''), grp: g[0], icon: g[1], x: true, d: d };
  });
}
zcGroups = function (q) {
  var n = String(q || '').trim(), by = {}, G = [];
  ZC_REF.forEach(function (e) {
    var v = ZC_V3[e.id] && zcV3On() ? cr300Get(ZC_V3[e.id]) : null;
    if (!n || (e.n + ' ' + e.sum + ' ' + e.grp).indexOf(n) >= 0 || (v && cr300Has(v, n))) (by[e.grp] = by[e.grp] || []).push(e);
  });
  zcV3Extra().forEach(function (e) { if (!n || e.grp.indexOf(n) >= 0 || cr300Has(e.d, n)) (by[e.grp] = by[e.grp] || []).push(e); });
  ZC_GORDER.forEach(function (g) { if (by[g]) G.push({ g: g, L: by[g] }); });
  Object.keys(by).forEach(function (g) { if (ZC_GORDER.indexOf(g) < 0) G.push({ g: g, L: by[g] }); });
  return G;
};
zcPick = function () {
  var c = zcClient(), mine = c ? zcOfClient(c).map(function (e) { return e.id; }) : [], rel = c && zcV3On() ? cr300Related(c) : [], G = zcGroups(S.zcQ);
  return '<div id="zcgrid">' + (G.length ? G.map(function (x) {
    return '<h4 class="zcgl">' + zcEsc(x.g) + ' <small>' + x.L.length + '</small></h4><div class="zcgrid">' + x.L.map(function (e) {
      var on = S.zcId === e.id, has = mine.indexOf(e.id) >= 0 || (e.x && rel.indexOf(e.v3) >= 0);
      return '<button class="zcpick' + (on ? ' on' : '') + '" data-a="zcOpen" data-v="' + e.id + '"' + (on ? ' aria-current="true"' : '') + '><span class="zcic" aria-hidden="true">' + e.icon + '</span><span><b>' + zcEsc(e.n) + '</b><small>' + zcEsc(e.x ? e.en : e.sum.split('.')[0]) + '</small></span>' + (has ? '<em class="zcmine">عند العميل</em>' : '') + '</button>';
    }).join('') + '</div>';
  }).join('') : '<p class="zcempty">مفيش حالة بالاسم ده.</p>') + '</div>';
};
function zcV3Card(id) {
  if (!zcV3On() || !cr300Get(id)) return '';
  var c = zcV3Ctx(); cr300State = { client: c, id: id, q: '' };
  return '<div id="cr300mount" class="zcv3x">' + cr300View(c, cr300State) + '</div>';
}
function zcV3Sec(id, title) {
  var card = zcV3Card(id);
  return card ? '<section class="zcv3sec" aria-label="' + title + '"><div class="zcv3h"><h3>📚 ' + title + '</h3><small>التعريف والأسباب، قرار البداية، أسئلة الكشف، مثال محسوب، «لو حصل كده أعمل إيه؟»، المتابعة والمراجع</small></div>' + card + '</section>' : '';
}
function zcV3Head(e) {
  var c = zcClient(), has = c && cr300Related(c).indexOf(e.v3) >= 0;
  return '<article class="zcfull" aria-labelledby="zcft"><div class="zcfh"><span class="zcbig" aria-hidden="true">' + e.icon + '</span><div><small class="zcgrp">' + zcEsc(e.grp) + '</small><h2 id="zcft">' + zcEsc(e.n) + ' <bdi dir="ltr" class="zcen">' + zcEsc(e.en) + '</bdi></h2><p>' + zcEsc(e.sum) + '</p></div>' + zcBadge() + '</div>'
    + (c ? '<div class="zcfor">👤 مطابقة مع ملف <b>' + zcEsc(c.name || c.code) + '</b>' + (has ? ' — مرتبطة بحالات مسجّلة عنده' : '') + ' <button class="link" data-a="zcBack">رجوع لملف العميل ‹</button></div>' : '');
}
zcFull = (function (f) { return function (e) {
  var h = f.apply(this, arguments), s = zcV3Sec(ZC_V3[e.id], 'المرجع السريري الموسع');
  return s ? h.replace('<div class="zcsrc">', s + '<div class="zcsrc">') : h;
}; })(zcFull);
zcPage = (function (f) { return function () {
  var x = S.zcId && S.zcId.indexOf('v3_') === 0 ? zcV3Extra().filter(function (e) { return e.id === S.zcId; })[0] : null;
  if (S.zcId && S.zcId.indexOf('v3_') === 0 && !x) S.zcId = '';
  var keep = S.zcId; if (x) S.zcId = '';
  var h = f.apply(this, arguments); S.zcId = keep;
  var N = ZC_REF.length + zcV3Extra().length;
  h = h.replace('اختار أي حالة ويطلع لك ملخص إزاي تتعامل معاها وأهم الإرشادات', 'اختار أي حالة من ' + N + ' حالة ويطلع لك ملخص إزاي تتعامل معاها وأهم الإرشادات والمرجع السريري الموسع');
  if (x) {
    h = h.replace(/<div id="zcgrid">[\s\S]*?<\/div><\/nav>/, function () { return zcPick() + '</nav>'; });
    h = h.replace('<div class="zclay"', '<div class="zclay has"').replace(/<div class="zcmain">[\s\S]*$/, function () { return '<div class="zcmain">' + zcV3Head(x) + zcV3Sec(x.v3, 'المرجع السريري') + '</article></div></div></div>'; });
  }
  return h;
}; })(zcPage);
function zcV3Act(id, pin) {
  var root = document.getElementById('cr300mount');
  if (!root || !zcV3On() || (id && !cr300Get(id))) return;
  if (!pin) { if (id) A.zcOpen(zcV3Sel(id)); return; }
  var k = zcClient(); if (!k) { toast('افتح زنها كلينك من ملف عميل علشان تضيف للمراجعة'); return; }
  k.cref = k.cref || { v: 1, pins: [] }; var p = k.cref.pins || []; k.cref.pins = p.indexOf(id) < 0 ? p.concat(id) : p.filter(function (i) { return i !== id; }); persist(k);
  cr300State = { client: zcV3Ctx(), id: id, q: '' }; root.innerHTML = cr300View(cr300State.client, cr300State);
}
if (typeof A !== 'undefined' && A.cr300Open) {
  A.cr300Open = (function (f) { return function (id) { if (S.view === 'zc') return zcV3Act(id || '', false); return f.apply(this, arguments); }; })(A.cr300Open);
  A.cr300Pin = (function (f) { return function (id) { if (S.view === 'zc') return zcV3Act(id, true); return f.apply(this, arguments); }; })(A.cr300Pin);
}
// الملف الطبي: المرجع الموسع مطوي تحت إرشادات زنها كلينك
if (typeof cr300Panel === 'function') cr300Panel = (function (f) { return function (c) { var h = f.apply(this, arguments); return h ? '<details class="ucard zcv3med"><summary><span class="zclogo" aria-hidden="true">📚</span> المرجع السريري الموسع <small>' + cr300DB.length + ' حالة · مطابقة حالات العميل وقائمة المراجعة</small></summary>' + h + '</details>' : h; }; })(cr300Panel);
if (window.DPApp) window.DPApp.ZC.v3 = { map: ZC_V3, ready: zcV3On, extra: zcV3Extra };
// القائمة بتتحرك للحالة المختارة (عمودي على الكمبيوتر، أفقي على الموبايل) من غير ما تحرّك الصفحة
function zcV3Focus() { try { var b = document.querySelector('main .zcpick.on'), x = window.scrollX, y = window.scrollY; if (b && b.scrollIntoView) { b.scrollIntoView({ block: 'nearest', inline: 'center' }); window.scrollTo(x, y); } } catch (e) { } }
main0 = (function (f) { return function () { var r = f.apply(this, arguments); if (S.view === 'zc') zcV3Focus(); return r; }; })(main0);
document.addEventListener('input', function (ev) { if (ev.target && ev.target.id === 'zcq') zcV3Focus(); });
