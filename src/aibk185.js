// ================= 1.85 «وجبة بالذكاء الاصطناعي» بجانب «وجبة من البنك» — طلب المالك 2026-11-28
// فُصل باني الوجبات بالذكاء الاصطناعي عن «المساعد الذكي» ونُقل إلى خطوة «التوزيع على الوجبات»: زر «✦ ＋ وجبة بالذكاء الاصطناعي» بجانب «🍲 ＋ وجبة من البنك» بالشكل نفسه.
// يفتح لوحة مثل لوحة البنك: الأيام ← اسم الطبق أو وصفه ← «✦ ولّد» ← بطاقة الوصفة (الصورة، واستيراد الناقص تلقائياً، و✎ الأسماء) بمقدار نصيب الوجبة
// ← «✓ أضفها للوجبة واحفظها في البنك»: تُحفظ وجبة في «بنك الوجبات» (مكوناتها من قاعدة الأصناف) مع وصفتها (الخطوات والوقت والصورة)،
//    ثم تُضاف للوجبة بالمسار نفسه لـ«وجبة من البنك» (حصص الوجبة من مكوناتها وباقي اليوم يُوزَّع تلقائياً)، وتصل «زنها» بوصفتها عبر مسار وصفات البنك الموجود.
var AIBK = { si: null, h: {} };
function aibkHold(c, q) { var h = AIBK.h[q.i] || (AIBK.h[q.i] = { name: q.name, recipe: '', rcp: null }); var md = null; try { md = genDist(c); } catch (e) { } h.share = md && md[q.i] ? Math.round(E.countsVals(md[q.i], D).k) : 0; h.type = q.type; return h; }
rcpOf = (function (f) { return function (c, v) { var s = String(v); if (s.charAt(0) === 'b') { var h = AIBK.h[+s.slice(1)]; return h ? { g: null, ml: h, gi: -1, mi: -1 } : null; } return f.apply(this, arguments); }; })(rcpOf);
function aibkFit(c, h, si) {      // المقدار = الأصغر بين نصيب الوجبة من السعرات وما يتسع في حصص اليوم لكل مجموعة (بعد وجبات البنك الأخرى)
  var K = rcpCalc(h.rcp), k0 = rcpScale(K, h.share), cn = (genCounts(c).cn || []).map(Number), used = new Array(13).fill(0), tot = new Array(13).fill(0), lim = '', k = k0;
  Object.keys(c.eqvBank || {}).forEach(function (s2) { if (+s2 !== si) (c.eqvBank[s2].prof || []).forEach(function (v, g) { used[g] += v; }); });
  K.rows.forEach(function (x) { if (x.include && x.status === 'ok' && x.food && x.eR > 0) { var f = E.byName(D)[x.food]; if (f) tot[f.g] += x.eR; } });
  tot.forEach(function (t, g) { if (!(t > 0)) return; var kg = Math.max(0, (cn[g] || 0) - used[g]) / t; if (kg < k) { k = kg; lim = D.groups[g]; } });
  k = Math.floor(k * 4 + 1e-9) / 4; return { K: K, k: k, k0: k0, lim: k < k0 ? lim : '' };
}
rcpShare = (function (f) { return function (c, ml) { if (ml && ml.share != null && !ml.id && ml.rcp) { var si = +Object.keys(AIBK.h).filter(function (k) { return AIBK.h[k] === ml; })[0], F = aibkFit(c, ml, si); return F.k > 0 ? Math.round(F.K.kcal * F.k) : ml.share; } return f.apply(this, arguments); }; })(rcpShare);
A.rcpGen = (function (f) { return function (v) { if (String(v).charAt(0) === 'b') { var h = AIBK.h[+String(v).slice(1)], el = document.getElementById('aibk_q'); if (h && el) h.recipe = el.value.trim(); if (h && !h.recipe) { toast('اكتب اسم الطبق أو وصفه'); return; } } return f.apply(this, arguments); }; })(A.rcpGen);
function aibkDays(c, q) {      // اختيار الأيام بنفس شكل لوحة البنك (data-bkd يقرؤه genBkPick)
  var ds = c.eqvDays && c.eqvDays.length ? c.eqvDays : [{ n: 'اليوم 1' }], ed = Math.min(genOf(c).ed || 0, ds.length - 1), wk = c.eqvWeek || [];
  var wd = function (k) { return D.days.filter(function (_, d) { return (wk[d] != null && ds[wk[d]] ? wk[d] : d % ds.length) === k; }).join('، '); };
  return '<div class="eqbkd"><span class="small">أضفها في:</span>' + ds.map(function (x, k) { return '<label class="chk"><input type="checkbox" data-bkd="' + k + '"' + (k === ed ? ' checked' : '') + '> ' + esc(x.n || 'اليوم ' + (k + 1)) + (ds.length > 1 || wk.length ? ' <small>(' + esc(wd(k)) + ')</small>' : ' <small>(كل أيام الأسبوع)</small>') + '</label>'; }).join('') + '</div>';
}
function aibkPanel(c, q) {
  var h = aibkHold(c, q), v = 'b' + q.i, card = h.rcp ? rcpCard(c, v, h) : '';
  card = card.replace(/<p class="rcppin[^"]*">[\s\S]*?<\/p>/g, '').replace(/<button[^>]*data-a="rcp(Save|Pin|Unpin)"[^>]*>[\s\S]*?<\/button>/g, '');      // لا تثبيت ولا مكتبة منفصلة هنا: البنك هو المكتبة
  var busy = RCP.busy['r' + v];
  return '<div class="eqbkp eqaip" role="dialog" aria-label="وجبة بالذكاء الاصطناعي لـ' + esc(q.name) + '"><div class="eqbkh"><b>✦ وجبة بالذكاء الاصطناعي لـ«' + esc(q.name) + '»</b><button class="link" data-a="aiBk" data-v="' + q.i + '">إغلاق</button></div>'
    + aibkDays(c, q)
    + '<div class="eqaiq"><input id="aibk_q" aria-label="اسم الطبق أو وصفه" value="' + esc(h.recipe || '') + '" placeholder="اسم الطبق أو وصفه، مثلاً: فول بالزيت الحار" maxlength="60"><button data-a="rcpGen" data-v="' + v + '"' + (busy ? ' disabled' : '') + '>' + (busy ? '… جارٍ' : '✦ ولّد') + '</button></div>'
    + (h.share ? '<p class="small">نصيب «' + esc(q.name) + '» ≈ ' + h.share + ' سعرة؛ تُضبط الوصفة عليه تلقائياً.</p>' : '')
    + (h.rcp ? (function () { var F = aibkFit(c, h, q.i); return F.k < 0.25 ? '<p class="warn small">⚠ لا تتسع هذه الوصفة في حصص اليوم (' + esc(F.lim) + '). جرّب وصفة أخف أو وجبة أخرى.</p>' : F.lim ? '<p class="small">ℹ قُلّل المقدار إلى ×' + F.k + ' ليتسع في حصص اليوم (' + esc(F.lim) + ').</p>' : ''; })() : '')
    + card
    + (h.rcp ? '<p class="genfoot"><button data-a="aiBkOk" data-v="' + q.i + '">✓ أضفها للوجبة واحفظها في البنك</button></p><p class="small">تُحفظ في «بنك الوجبات» بوصفتها، وتملأ حصص الوجبة بمكوناتها، ويُوزَّع باقي اليوم تلقائياً كوجبات البنك.</p>' : '')
    + '</div>';
}
genBkHead = (function (f) { return function (c, q) {
  if (typeof GENX !== 'undefined' && GENX.bk === q.i && AIBK.si === q.i) AIBK.si = null;      // لوحة البنك مفتوحة: تُغلق لوحة الذكاء الاصطناعي
  var h = f.apply(this, arguments); if (h.indexOf('data-a="genBk"') < 0 || h.indexOf('class="eqbk on"') >= 0) return h;      // للوجبة وجبة بنك: لا زر جديد
  var btn = '<button class="sec sm eqbk eqai" data-a="aiBk" data-v="' + q.i + '" aria-expanded="' + (AIBK.si === q.i) + '">✦ ＋ وجبة بالذكاء الاصطناعي</button>';
  return '<span class="eqbkrow">' + h + btn + '</span>';
}; })(genBkHead);
function aibkQ(c, si) { return E.slots(+c.meals || 5, D).filter(function (x) { return x.i === si && x.active; })[0] || null; }
genDistCards = (function (f) { return function (c) {      // الجوال (بطاقات): اللوحة داخل بطاقة الوجبة كلوحة البنك
  var h = f.apply(this, arguments), q = AIBK.si != null ? aibkQ(c, AIBK.si) : null; if (!q) return h;
  var at = h.indexOf('data-si="' + q.i + '">'); if (at < 0) return h; var h4 = h.indexOf('<h4>', at); return h4 < 0 ? h : h.slice(0, h4) + aibkPanel(c, q) + h.slice(h4);
}; })(genDistCards);
if (typeof genEqv === 'function') genEqv = (function (f) { return function (c) {      // الشاشة العريضة (جدول): اللوحة بعد جدول التوزيع كلوحة البنك
  var h = f.apply(this, arguments), q = AIBK.si != null && c ? aibkQ(c, AIBK.si) : null; if (!q || h.indexOf('data-si="' + q.i + '"') >= 0 && h.indexOf('eqaip') >= 0) return h;
  var t = h.indexOf('class="st gentbl eqdist"'); if (t < 0) return h; var e = h.indexOf('</table>', t); return e < 0 ? h : h.slice(0, e + 8) + aibkPanel(c, q) + h.slice(e + 8);
}; })(genEqv);
A.aiBk = function (v) { var c = cur(); if (!c) return; AIBK.si = AIBK.si === +v ? null : +v; if (AIBK.si != null) GENX.bk = null; main(); setTimeout(function () { var el = document.getElementById('aibk_q'); if (el && AIBK.si != null) { el.scrollIntoView({ block: 'center' }); el.focus(); } }, 40); };
A.aiBkOk = function (v) {
  var c = cur(), si = +v, h = AIBK.h[si]; if (!c || !h || !h.rcp) return; var r = h.rcp, F = aibkFit(c, h, si), K = F.K, k = F.k, by = E.byName(D), ok = K.rows.filter(function (x) { return x.include && x.status === 'ok' && x.food && x.eR > 0; });
  if (k < 0.25) { toast('⛔ لا تتسع هذه الوصفة في حصص اليوم (' + F.lim + ')'); return; }
  if (!ok.length) { toast('لا مكونات محسوبة في الوصفة بعد'); return; }
  var m = {}; ok.forEach(function (x) { m[x.food] = (m[x.food] || 0) + x.eR * k; }); var ings = Object.keys(m).map(function (n) { var f = by[n]; return { n: n, g: f.g, e: Math.max(0.5, Math.round(m[n] * 2) / 2) }; });
  var ks = [].slice.call(document.querySelectorAll('[data-bkd]:checked')).map(function (x) { return +x.dataset.bkd; }), obj0 = genBkObj('x', ings), bad = [];      // الفحص قبل الحفظ (لا شيء نصف منفّذ)
  (ks.length ? ks : [genOf(c).ed || 0]).forEach(function (kk) { var x = (c.eqvDays || [])[kk]; if (!x) return; var bk = Object.assign({}, x.bank || {}); bk[si] = obj0; var ov = genBkOver(x.cn || genCounts(c).cn, bk); if (ov.length) bad.push((x.n || 'اليوم ' + (kk + 1)) + ': ' + ov.join('، ')); });
  if (bad.length) { toast('⛔ لا تتسع في: ' + bad.join(' • ')); return; }
  // 1) بنك الوجبات: الوصفة بمقاديرها الأصلية (حصة واحدة من الوصفة) + خطواتها ووقتها وصورتها لـ«زنها»
  var nm = String(r.title || h.recipe || 'وجبة').trim().slice(0, 50), base = nm, i = 2; while (D.bank.some(function (b) { return bkNorm(b.n) === bkNorm(nm); })) nm = base + ' (' + (i++) + ')';
  var tIdx = { B: 0, L: 1, D: 2, S: 3 }[h.type], mm = [0, 0, 0, 0]; if (tIdx != null) mm[tIdx] = 1; else mm = [1, 1, 1, 0];
  var meal = DPRecipe.toMeal(ok, { id: 'U-AI-' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), n: nm, m: mm, note: 'وصفة بالذكاء الاصطناعي (' + (r.prov === 'gl' ? 'Gemini' : r.prov || '') + ')، حصصها محسوبة من قاعدتك', time: '' }), er = E.validateMeal(D, meal), saved = false;
  if (!er) { var M = bkSet(); M.custom = M.custom || []; M.custom.push(meal); var R = rcAll(); R[meal.id] = { steps: (r.steps || []).slice(0, 8), mins: r.minutes || 0, tip: '', img: r.img || '', key: r.key || '', yt: '' }; saveSettings(); applyS(); saved = true; }
  // 2) إلى الوجبة بمسار «وجبة من البنك» (الأيام المختارة، والحصص من مكوناتها بمقدار نصيبها، وباقي اليوم يُوزَّع)
  GENX.bkList = [{ n: nm, ings: ings }]; GENX.bk = si; var before = JSON.stringify(c.eqvDays || []); A.genBkPick(0);
  if (JSON.stringify(c.eqvDays || []) === before) { GENX.bk = null; if (saved) toast('حُفظت «' + nm + '» في البنك، لكنها لم تُضف للوجبة (راجع حصص اليوم)'); main(); return; }
  delete AIBK.h[si]; AIBK.si = null; main(); toast('✓ «' + nm + '» في الوجبة' + (saved ? ' وفي «بنك الوجبات» بوصفتها' : ' (لم تُحفظ في البنك: ' + er + ')'));
};
// إزالة الباني من «المساعد الذكي» (مكانه الآن بجانب «وجبة من البنك»)
ai176Meal = (function (f) { return function () { return f.apply(this, arguments).replace(/<div class="ai176r">[\s\S]*?<\/div>/, '').replace(/<article class="rcp"[\s\S]*?<\/article>/, ''); }; })(ai176Meal);
ai176Panel = (function (f) { return function () { return f.apply(this, arguments).replace(/<button class="sec" data-a="rcpLib"[^>]*>[^<]*<\/button>\s?/, '').replace(/<section class="rcplib"[\s\S]*?<\/section>/, ''); }; })(ai176Panel);
if (typeof window !== 'undefined') window.AIBK = AIBK;
