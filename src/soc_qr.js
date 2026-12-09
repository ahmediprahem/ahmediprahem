// ================= 2.60 مولّد QR في محرر التصميم (طلب المالك)
// الأخصائي يكتب رابط أو رقم واتساب أو تليفون أو إيميل أو نص، ويختار شكل النقط والعيون والألوان (لون واحد أو تدرّج) والخلفية والإطار ونص الإطار، أو ستايل جاهز.
// الكود بيترسم بالمحرك نفسه (طبقة k:'qr' في soc_engine.js) فبيتصدّر JPG/PDF/ZIP زي أي عنصر، والمصفوفة من qrcode-generator (MIT).
var SOCQ = { qt: 'url', qv: '' }, SOCQ_TYPES = [['url', 'رابط', 'https://zenhapro.com/…'], ['wa', 'واتساب', 'رقم الواتساب بكود الدولة'], ['tel', 'اتصال', 'رقم التليفون'], ['mail', 'إيميل', 'name@example.com'], ['txt', 'نص', 'أي نص قصير']];
var SOCQ_LAB = { sq: 'مربعات', round: 'ناعم متصل', dot: 'دواير', dia: 'معيّنات', small: 'مربعات صغيرة', vbar: 'خطوط رأسية', hbar: 'خطوط أفقية', star: 'نجوم', circle: 'دائرة', leaf: 'ورقة', drop: 'نقطة', none: 'بدون', card: 'كارت بظل', border: 'برواز', label: 'برواز بنص تحت', labeltop: 'برواز بنص فوق', bubble: 'فقاعة كلام' };
// ستايلات جاهزة بألوان الهوية (بتتبع لوحة التصميم)
var SOCQ_PRESETS = [['كلاسيك', { dot: 'sq', eye: 'sq', eyi: 'sq', c: '@ink', c2: '', ce: '', ci: '', bg: '#ffffff', frm: 'none' }], ['ناعم', { dot: 'round', eye: 'round', eyi: 'round', c: '@a1', c2: '', ce: '@ink', ci: '@a1', bg: '#ffffff', frm: 'card' }],
  ['دواير', { dot: 'dot', eye: 'circle', eyi: 'circle', c: '@ink', c2: '', ce: '@a1', ci: '@a1', bg: '#ffffff', frm: 'none' }], ['ورقة', { dot: 'round', eye: 'leaf', eyi: 'leaf', c: '@a1', c2: '@a2', gd: 'l', ce: '', ci: '', bg: '#ffffff', frm: 'border' }],
  ['خطوط', { dot: 'vbar', eye: 'round', eyi: 'dia', c: '@ink', c2: '', ce: '@a1', ci: '@ink', bg: '#ffffff', frm: 'label', lab: 'امسح الكود' }], ['نجوم', { dot: 'star', eye: 'drop', eyi: 'circle', c: '@a1', c2: '@ink', gd: 'r', ce: '@ink', ci: '@a1', bg: '#ffffff', frm: 'bubble', lab: 'احجز ميعادك' }]];
SOC_TOOLS.splice(SOC_TOOLS.map(function (t) { return t[0]; }).indexOf('zlib') + 1, 0, ['qr', 'QR', 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h2v2h-2z M18 18h2v2h-2z M18 14h2v2h-2z M14 18h2v2h-2z']);
// النص اللي بيتشفّر فعلًا من النوع والقيمة
function socQData(t, v) { v = String(v || '').trim(); if (!v) return ''; var ad = v.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/[^\d]/g, '');
  if (t === 'url') return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : 'https://' + v.replace(/^\/+/, '');
  if (t === 'wa') { if (/^0\d{10}$/.test(ad)) ad = '2' + ad; return ad ? 'https://wa.me/' + ad : ''; }
  if (t === 'tel') { var tp = v.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/[^\d+]/g, ''); return tp ? 'tel:' + tp : ''; }
  if (t === 'mail') return 'mailto:' + v; return v; }
function sedQL() { var L = ED.sel && sedL(ED.sel); return L && L.k === 'qr' ? L : null; }
function socQLum(h) { h = SOC.hex(h || '#000').slice(1); var c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function socQContrast(L, P) { var bg = L.bg === 'none' ? (SOC.col(sedPage().bg, P) || '#ffffff') : (SOC.col(L.bg || '#ffffff', P) || '#ffffff'), cs = [L.c || '@ink'].concat(L.c2 ? [L.c2] : []), lb = socQLum(bg);
  return Math.min.apply(null, cs.map(function (c) { var l = socQLum(SOC.col(c, P) || '#000'); return (Math.max(l, lb) + 0.05) / (Math.min(l, lb) + 0.05); })) * (socQLum(SOC.col(cs[0], P) || '#000') > lb ? -1 : 1); }
// ألوان الهوية مرتّبة من الأغمق (أقوى تباين على الأبيض)؛ القوالب الغامقة لون نصّها فاتح، فالكود مايتعملش بيه
function socQDarks(P) { var r = ['ink', 'a1', 'a2', 'on1', 'card', 'bg', 'soft'].filter(function (t) { return P[t]; }).map(function (t) { return [t, (1.05) / (socQLum(P[t]) + 0.05)]; }).filter(function (x) { return x[1] >= 3.2; }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return '@' + x[0]; });
  return r.length ? r : ['#111111']; }
// '@ink' = أغمق لون، '@a1' = تاني أغمق (أو الأول لو مفيش)، والباقي زي ما هو
function socQTok(v, P) { var d = socQDarks(P); return v === '@ink' ? d[0] : v === '@a1' ? (d.filter(function (x) { return x !== d[0] && x !== '@ink'; })[0] || (P.a1 && (1.05) / (socQLum(P.a1) + 0.05) >= 3.2 ? '@a1' : d[0])) : v; }
function sedQPrev(key, v) { return '<canvas width="120" height="' + (key === 'frm' && /label|bubble/.test(v) ? 148 : 120) + '" data-qprev="' + key + '|' + v + '"></canvas>'; }
function sedQPrevDraw() { var P = socPalOf(ED.d), L0 = sedQL() || {}; [].forEach.call(document.querySelectorAll('#sedpanel canvas[data-qprev]'), function (c) { var p = c.getAttribute('data-qprev').split('|'), g = c.getContext('2d'), L = { k: 'qr', q: 'zenha', x: 6, y: 6, w: c.width - 12, h: c.height - 12, dot: L0.dot || 'sq', eye: L0.eye || 'sq', eyi: L0.eyi || 'sq', c: L0.c || socQDarks(P)[0], c2: L0.c2, gd: L0.gd, ce: L0.ce, ci: L0.ci, bg: '#ffffff', frm: 'none', fc: L0.fc, ft: L0.ft, lab: 'امسح' };
  if (p[0] === 'preset') { var ps = SOCQ_PRESETS[+p[1]][1]; Object.keys(ps).forEach(function (k) { L[k] = /^(c|c2|ce|ci)$/.test(k) && ps[k] ? socQTok(ps[k], P) : ps[k]; }); L.lab = 'امسح'; if (/label|bubble/.test(L.frm)) { L.w = 96; L.x = 12; } } else L[p[0]] = p[1];
  if (p[0] === 'eye' || p[0] === 'eyi') { L.x = -14; L.y = -14; L.w = L.h = 260; L.bg = 'none'; } g.clearRect(0, 0, c.width, c.height); SOC.drawLayer(g, L, { pal: P, k: 1, guides: 0, brand: {} }); }); }
function sedQGrid(key, list, cur) { return '<div class="sedgridel">' + list.map(function (v) { var on = (cur || list[0]) === v; return '<button type="button" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-a="sedQSet" data-v="' + key + '|' + v + '" aria-label="' + SOCQ_LAB[v] + '" title="' + SOCQ_LAB[v] + '">' + sedQPrev(key, v) + '</button>'; }).join('') + '</div>'; }
function sedPanelQr() { var L = sedQL(), P = socPalOf(ED.d), qt = L ? (L.qt || 'url') : SOCQ.qt, qv = L ? (L.qv == null ? L.q : L.qv) : SOCQ.qv, ty = SOCQ_TYPES.filter(function (t) { return t[0] === qt; })[0] || SOCQ_TYPES[0], b = ED.d.brand || socBrandDef();
  var h = '<div class="sedf"><b>محتوى الكود</b><div class="sedchips" role="group" aria-label="نوع المحتوى">' + SOCQ_TYPES.map(function (t) { var on = qt === t[0]; return '<button type="button" class="sedchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-a="sedQType" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>'
    + '<label class="sedrow col"><span>' + ty[1] + '</span><input type="' + (qt === 'mail' ? 'email' : qt === 'wa' || qt === 'tel' ? 'tel' : 'text') + '" dir="ltr" id="sedqv" data-sedq="qv" value="' + esc(qv || '') + '" placeholder="' + esc(ty[2]) + '" aria-label="' + ty[1] + '"></label>'
    + (qt === 'url' && b.handle ? '<button type="button" class="socbtn sec sm" data-a="sedQBrand">استخدم رابطك من «الهوية» (' + esc(b.handle) + ')</button>' : '')
    + (qt === 'wa' ? '<p class="sedhint">الرقم المصري اللي بيبدأ بـ ٠ بيتحوّل لكود مصر (٢٠) لوحده.</p>' : '')
    + (L ? '<p class="sedhint" id="sedqout" dir="ltr">' + esc(L.q || '') + '</p>' : '<button type="button" class="socbtn" data-a="sedQAdd">أضف QR للتصميم</button>') + '</div>';
  h += '<div class="sedf"><b>ستايلات جاهزة</b><div class="sedgridel">' + SOCQ_PRESETS.map(function (p, i) { return '<button type="button" data-a="sedQPreset" data-v="' + i + '" aria-label="ستايل ' + p[0] + '" title="' + p[0] + '">' + sedQPrev('preset', i) + '</button>'; }).join('') + '</div></div>';
  if (!L) return h + '<p class="sedhint">بعد ما تضيف الكود هتقدر تغيّر شكل النقط والعيون والألوان والإطار.</p>';
  var ct = socQContrast(L, P);
  h += '<div class="sedf"><b>شكل النقط</b>' + sedQGrid('dot', SOC.QR_DOTS, L.dot) + '</div>'
    + '<div class="sedf"><b>شكل العين</b><p class="sedhint">الإطار الخارجي للمربعات الثلاثة في الأركان.</p>' + sedQGrid('eye', SOC.QR_EYES, L.eye) + '<b>قلب العين</b>' + sedQGrid('eyi', SOC.QR_EYI, L.eyi) + '</div>'
    + '<div class="sedf"><b>لون الكود</b>' + sedSw(1, L.c || '@ink', 'c')
    + '<div class="sedchips" role="group" aria-label="التدرّج">' + [['', 'لون واحد'], ['l', 'تدرّج مايل'], ['r', 'تدرّج دائري']].map(function (o) { var on = (L.c2 ? (L.gd || 'l') : '') === o[0]; return '<button type="button" class="sedchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-a="sedQGrad" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'
    + (L.c2 ? '<b>لون التدرّج التاني</b>' + sedSw(1, L.c2, 'c2') : '')
    + '<b>لون العيون</b><div class="sedchips"><button type="button" class="sedchip' + (!L.ce ? ' on' : '') + '" aria-pressed="' + !L.ce + '" data-a="sedQSet" data-v="ce|">زي الكود</button></div>' + sedSw(1, L.ce || '', 'ce')
    + '<b>لون قلب العين</b><div class="sedchips"><button type="button" class="sedchip' + (!L.ci ? ' on' : '') + '" aria-pressed="' + !L.ci + '" data-a="sedQSet" data-v="ci|">زي العين</button></div>' + sedSw(1, L.ci || '', 'ci')
    + '<b>الخلفية</b><div class="sedchips"><button type="button" class="sedchip' + (L.bg === 'none' ? ' on' : '') + '" aria-pressed="' + (L.bg === 'none') + '" data-a="sedQSet" data-v="bg|none">شفافة</button><button type="button" class="sedchip' + (!L.bg || L.bg === '#ffffff' ? ' on' : '') + '" data-a="sedQSet" data-v="bg|#ffffff">أبيض</button></div>' + sedSw(1, L.bg && L.bg !== 'none' ? L.bg : '#ffffff', 'bg')
    + (ct > 0 && ct < 3.2 ? '<p class="sedwarn" id="sedqwarn" role="status">⚠ التباين بين لون الكود والخلفية ضعيف، وممكن الموبايل مايقراهوش. غمّق الكود أو فتّح الخلفية.</p>' : ct < 0 ? '<p class="sedwarn" id="sedqwarn" role="status">⚠ الكود أفتح من الخلفية (معكوس)، وموبايلات كتير مابتقراش الشكل ده. خلّي الكود أغمق من الخلفية.</p>' : '') + '</div>'
    + '<div class="sedf"><b>الإطار</b>' + sedQGrid('frm', SOC.QR_FRM, L.frm)
    + (/label|bubble/.test(L.frm || '') ? '<label class="sedrow col"><span>نص الإطار</span><input type="text" data-sedq="lab" maxlength="28" value="' + esc(L.lab == null ? 'امسح الكود' : L.lab) + '" aria-label="نص الإطار"></label>' : '')
    + (L.frm && L.frm !== 'none' && L.frm !== 'card' ? '<b>لون الإطار</b>' + sedSw(1, L.fc || '@a1', 'fc') + (/label|bubble/.test(L.frm) ? '<b>لون نص الإطار</b>' + sedSw(1, L.ft || '@on1', 'ft') : '') : '') + '</div>'
    + '<div class="sedf"><label class="sedchk"><input type="checkbox" data-sedq="lg"' + (L.lg ? ' checked' : '') + (b.logo && S.settings.logo ? '' : ' disabled') + '> شعار العيادة في نص الكود</label>'
    + (b.logo && S.settings.logo ? '<p class="sedhint">الكود بيتعمل بأعلى تصحيح أخطاء عشان يفضل يتقري مع الشعار.</p>' : '<p class="sedhint">ارفع شعارك من «الهوية» الأول.</p>') + '</div>'
    + '<p class="sedhint">امسح الكود بموبايلك قبل ما تنشر. الأضمن: كود غامق على خلفية فاتحة، ومقاس مايقلّش عن ٢٠٠ بكسل.</p>';
  return h; }
// الإطار اللي فيه نص محتاج طول أكبر بـ٢٤٪؛ المقاس بيتظبط حوالين نفس المركز
function sedQFit(L, pf) { var was = /label|bubble/.test(pf || ''), lb = /label|bubble/.test(L.frm || ''), S = Math.min(L.w, was ? L.h / 1.24 : L.h), cy = L.y + L.h / 2; L.x += (L.w - S) / 2; L.w = S; L.h = lb ? Math.round(S * 1.24) : S; L.y = cy - L.h / 2; }
function sedQApply(L) { L.q = socQData(L.qt || 'url', L.qv); }
var sedLabelQ0 = sedLabel; sedLabel = function (L) { return L.k === 'qr' ? 'كود QR' : sedLabelQ0(L); };
var sedSelectQ0 = sedSelect; sedSelect = function (id) { sedSelectQ0(id); var L = ED && sedQL(); if (!ED) return; if (ED.tool === 'qr') sedPanel(); else if (L && ED.tool && !sedMob()) A.sedTool('qr'); };
var sedCtxBarQ0 = sedCtxBar; sedCtxBar = function () { sedCtxBarQ0(); var el = $('#sedctx'), L = ED && sedQL(); if (el && L && !el.querySelector('[data-v="qr"]')) el.insertAdjacentHTML('afterbegin', '<button type="button" data-a="sedTool" data-v="qr">' + sedI('M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h2v2h-2z M18 18h2v2h-2z') + '<span>تعديل الكود</span></button>'); };
var sedPanelQ0 = sedPanel; sedPanel = function () { sedPanelQ0(); if (ED && ED.tool === 'qr' && $('#sedpanel')) sedQPrevDraw(); };
function sedQUpd(fn) { sedFlush(); var L = sedQL(); if (!L) return; fn(L); sedChanged(); sedPanel(); }
Object.assign(A, {
  sedQType: function (v) { var L = sedQL(); if (!L) { SOCQ.qt = v; SOCQ.qv = ''; sedPanel(); var i = $('#sedqv'); if (i) i.focus(); return; } sedQUpd(function (L) { L.qt = v; L.qv = ''; sedQApply(L); }); var i2 = $('#sedqv'); if (i2) i2.focus(); },
  sedQBrand: function () { var b = ED.d.brand || socBrandDef(); if (!b.handle) return; var L = sedQL(); if (L) sedQUpd(function (L) { L.qt = 'url'; L.qv = b.handle; sedQApply(L); }); else { SOCQ.qt = 'url'; SOCQ.qv = b.handle; sedPanel(); } },
  sedQAdd: function () { var q = socQData(SOCQ.qt, SOCQ.qv); if (!q) { sedMsg('اكتب الرابط أو الرقم الأول', 1); var i = $('#sedqv'); if (i) i.focus(); return; }
    var W = ED.d.size[0], s = Math.round(W * 0.4); sedCenterAdd({ k: 'qr', qt: SOCQ.qt, qv: SOCQ.qv, q: q, w: s, h: s, dot: 'sq', eye: 'sq', eyi: 'sq', c: socQDarks(socPalOf(ED.d))[0], bg: '#ffffff', frm: 'none' }); sedPanel(); },
  sedQSet: function (v) { var i = v.indexOf('|'), k = v.slice(0, i), val = v.slice(i + 1); sedQUpd(function (L) { var pf = L.frm; if (val === '') delete L[k]; else L[k] = val; if (k === 'frm') sedQFit(L, pf); }); },
  sedQGrad: function (v) { sedQUpd(function (L) { if (!v) { delete L.c2; delete L.gd; } else { L.gd = v; if (!L.c2) { var d = socQDarks(socPalOf(ED.d)).filter(function (x) { return x !== L.c; }); L.c2 = d[0] || '#0B3D91'; } } }); },
  sedQPreset: function (v) { var ps = SOCQ_PRESETS[+v]; if (!ps) return; var L = sedQL(); if (!L) { A.sedQAdd(); L = sedQL(); if (!L) return; }
    var P = socPalOf(ED.d); sedQUpd(function (L) { var pf = L.frm; Object.keys(ps[1]).forEach(function (k) { var v = ps[1][k]; if (v === '') delete L[k]; else L[k] = /^(c|c2|ce|ci)$/.test(k) ? socQTok(v, P) : v; }); if (!ps[1].gd) delete L.gd; sedQFit(L, pf); }); }
});
document.addEventListener('input', function (e) { var t = e.target; if (!ED || !t.getAttribute || !t.getAttribute('data-sedq')) return; var k = t.getAttribute('data-sedq'), L = sedQL();
  if (k === 'qv' && !L) { SOCQ.qv = t.value; return; } if (!L) return;
  if (k === 'lg') { sedQUpd(function (L) { if (t.checked) L.lg = 1; else delete L.lg; }); return; }
  if (k === 'qv') { L.qv = t.value; sedQApply(L); var o = $('#sedqout'); if (o) o.textContent = L.q; } else L[k] = t.value;
  sedDraw(); clearTimeout(ED.ct); ED.ct = setTimeout(function () { sedCommit(); sedPagesDraw(); }, 450); });
document.addEventListener('keydown', function (e) { if (!ED || e.key !== 'Enter' || !e.target || e.target.id !== 'sedqv' || sedQL()) return; e.preventDefault(); A.sedQAdd(); });
window.SOCQR = { data: socQData };
