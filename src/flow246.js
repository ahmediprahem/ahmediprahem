// ================= 2.47 (طلب المالك 2026-12-08، بمهارة human-centered-design-mastery): مسار «ولّد خطة» بلا تكرار — نظام الحصص فقط، والجرامات كما هي
// لا يتغير أي حساب ولا بيانات: الوحدات السابقة كما هي، وهذه الطبقة تعيد ترتيب العرض.
//   خمس خطوات بشريط واحد: ① الاحتياج ← ② النظام والشكل (ثم فحص السلامة) ← ③ الحصص (الجدول التركيبي + التوزيع في شاشة واحدة) ← ④ الوجبات ← ⑤ المراجعة والإرسال
// - السعرات والماكروز تُحسب وتُعدَّل في ① فقط: حُذفت الخطوتان الداخليتان «الطاقة» و«الماكروز» (وكانت زيارة «الماكروز» تحوّل طريقتها إلى «يدوي» دون قصد)،
//   ونُقل «تأثير الهضم 10%» إلى ①، و«نوع النظام الغذائي» صار قائمة واحدة في ② بدل قائمتين.
// - شريط أهداف واحد ثابت (المخطط مقابل الهدف) بدل «ملخص الجودة» الفارغ قبل التوليد، ومؤشرات الجدول التركيبي، وبطاقة «تحليل اليوم».
// - زر توليد رئيسي واحد أعلى «الوجبات»؛ وزر «وجبة جاهزة» واحد لكل وجبة (البنك أو الذكاء الاصطناعي)؛ و«المساعد الذكي» في «الوجبات» وحدها.
// - الطريق السريع: «اعتمد الفحص واقترح الخطة كاملة» (الحصص ← التوزيع ← الأسبوع) ثم المراجعة، وكل خطوة تبقى قابلة للتعديل.
// - «المراجعة» لا تقول «مطابق» قبل وجود خطة؛ و«ملخص الجودة» و«جدول البدائل» فيها.
var F246 = { V: ['الاحتياج', 'النظام والشكل', 'الحصص', 'الوجبات', 'المراجعة والإرسال'] };
function f246On(c) { return !!c && c.kind !== 'athlete'; }
function f246Vis(g) { var s = g.step || 1; return s <= 1 ? 0 : s <= 3 ? 1 : s === 4 ? ((g.es || 1) >= 5 ? 3 : 2) : 4; }
function f246Rm(x) { if (x && x.parentNode) x.parentNode.removeChild(x); }
function f246Dom(h) { var t = document.createElement('div'); t.innerHTML = h; return t; }
function f246Num(h3) { if (!h3) return; var n = h3.firstChild; if (n && n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/^\s*\d+\.\s*/, ''); }
function f246Foot(back, next, nextLabel) { return '<p class="genfoot eqfoot f246foot">' + (back != null ? '<button class="sec" data-a="f246Go" data-v="' + back + '" aria-label="السابق">›</button>' : '') + '<button data-a="f246Go" data-v="' + next + '">التالي: ' + nextLabel + ' ‹</button></p>'; }
A.f246Go = function (i) {
  var c = cur(); if (!c) return; var g = genOf(c); i = +i;
  var to = i <= 0 ? 1 : i === 1 ? (g.step === 3 ? 3 : 2) : i <= 3 ? 4 : 5;
  if (i === 2) g.es = 3; else if (i === 3) { g.es = 5; if (!c.baseCounts) c.baseCounts = genCounts(c).cn; if (!c.mealDist) c.mealDist = genDist(c); }
  A.genStep(to);
};
// ---------- شريط الخطوات الواحد
genStepper = (function (f) { return function (c, g) {
  if (!f246On(c)) return f.apply(this, arguments);
  var vi = f246Vis(g), V = F246.V, sub = g.step === 3 ? ' — فحص السلامة' : '';
  var mob = '<nav class="genstepm" aria-label="خطوات الخطة"><button class="sec" data-a="f246Go" data-v="' + Math.max(0, vi - 1) + '"' + (vi <= 0 ? ' disabled' : '') + ' aria-label="الخطوة السابقة">›</button><span><b>' + (vi + 1) + ' من ' + V.length + '</b> • ' + V[vi] + sub + '</span><button class="sec" data-a="f246Go" data-v="' + Math.min(V.length - 1, vi + 1) + '"' + (vi >= V.length - 1 ? ' disabled' : '') + ' aria-label="الخطوة التالية">‹</button></nav>';
  return mob + '<ol class="gensteps g171 f246steps" aria-label="خطوات الخطة">' + V.map(function (s, i) { var st = i < vi ? 'done' : i === vi ? 'on' : 'next';
    return '<li class="gs-' + st + '"><button class="sec sm" data-a="f246Go" data-v="' + i + '"' + (i === vi ? ' aria-current="step"' : '') + '><i>' + (st === 'done' ? '✓' : ['①', '②', '③', '④', '⑤'][i]) + '</i> ' + s + (i === vi && sub ? '<small>' + sub + '</small>' : '') + '</button></li>'; }).join('') + '</ol>';
}; })(genStepper);
genFlowHead = (function (f) { return function (c) { var h = f.apply(this, arguments); if (!f246On(c)) return h; try { var g = genOf(c), cs = GEN_STEPS[Math.max(0, Math.min(4, g.step - 1))][1]; return h.replace('• ' + cs + '</small>', '• ' + F246.V[f246Vis(g)] + '</small>'); } catch (e) { return h; } }; })(genFlowHead);
// ---------- شريط الأهداف الثابت: المخطط مقابل الهدف في مكان واحد
function f246Bar(c, g) {
  var T = null; try { T = E.targets(ec(c), D); } catch (e) { } if (!T) return '';
  var v = null, lab = 'حسب الحصص';
  if (g.step >= 5 && c.plan && c.plan.days && c.plan.method === 'eqv' && typeof genAvg === 'function') { var a = genAvg(c.plan); if (a) { v = { k: a[0], c: a[1], p: a[2], f: a[3] }; lab = 'متوسط الخطة'; } }
  if (!v) { try { var x = E.countsVals(genCounts(c).cn, D); v = { k: x.k, c: x.c, p: x.p, f: x.f }; } catch (e) { return ''; } }
  var act = null;      // 2.47 (قرار المالك): «فعلي» لا يُعرض؛ المهم ما تحويه الحصة (الاسمي)
  var ci = 0, cell = function (l, got, tgt, u) { var a0 = E.adequacy(got, tgt), w = Math.max(0, Math.min(100, Math.round(a0.pct))), av = act && act[ci++], ar = av != null && tgt > 0 ? Math.abs(av - tgt) / tgt : 0; return '<div class="f246c st-' + a0.st + '"><small>' + l + '</small><b>' + Math.round(got) + '<span> / ' + Math.round(tgt) + u + '</span></b>' + (av != null ? '<small class="a175act ' + (ar <= 0.05 ? 'ok' : ar <= 0.1 ? 'warn' : 'bad') + '" title="الفعلي من الأصناف المختارة (متوسط الأيام)">فعلي ' + Math.round(av) + '</small>' : '') + '<i style="--w:' + w + '%;--wn:' + (w / 100) + '" aria-hidden="true"></i></div>'; };
  return '<div class="f246bar" role="status" aria-live="polite" aria-label="المخطط مقابل الهدف"><span class="f246l">' + lab + '<br><button class="link" data-a="f246Go" data-v="0">الهدف ✎</button></span>'
    + cell('السعرات', v.k, T.kcal, '') + cell('كربوهيدرات', v.c, T.cho, ' جم') + cell('بروتين', v.p, T.pro, ' جم') + cell('دهون', v.f, T.fat, ' جم') + '</div>';
}
genTab = (function (f) { return function (c) {
  var h = f.apply(this, arguments); if (!f246On(c)) return h; var g = genOf(c); if ((g.step || 1) < 2) return h;
  h = h.replace(/<div class="g171cnt"[\s\S]*?<\/div><\/div>(?=<)/g, function (m) { return (m.match(/<div class="g171c /g) || []).length === 4 ? '' : m; });
  var at = h.indexOf('</ol>'); return at < 0 ? h : h.slice(0, at + 5) + f246Bar(c, g) + h.slice(at + 5);
}; })(genTab);
// ---------- ② النظام والشكل: «نوع النظام الغذائي» قائمة واحدة هنا
genSetup = (function (f) { return function (c) {
  var h = f.apply(this, arguments); if (!f246On(c)) return h;
  try { if (typeof dxClientBox === 'function' && typeof genDietBox === 'function') { var o = dxClientBox(c); if (o && h.indexOf(o) >= 0) h = h.replace(o, ''); } } catch (e) { }
  return h.replace(/<button data-a="genStep" data-v="3">التالي: الفحص ›<\/button>/, '<button data-a="genStep" data-v="3">التالي: فحص السلامة ‹</button>');
}; })(genSetup);
// ---------- فحص السلامة: الطريق السريع
genRev = (function (f) { return function (c) {
  var h = f.apply(this, arguments); if (!f246On(c)) return h;
  return h.replace('<button data-a="genRevOk">اعتمد الفحص والتالي ›</button>', '<button data-a="f246Fast">✦ اعتمد الفحص واقترح الخطة كاملة</button> <button class="sec" data-a="genRevOk">اعتمد الفحص وابنِ خطوة بخطوة ‹</button><small class="f246fast">الطريق السريع يقترح الحصص والتوزيع والأصناف ويولّد الأسبوع ثم يفتح المراجعة؛ وكل خطوة تبقى قابلة للتعديل.</small>');
}; })(genRev);
A.f246Fast = function () {
  var c = cur(); if (!f246On(c)) return; var g = genOf(c);
  if (planOf(c).has && !confirm('ستُستبدل الخطة الحالية بخطة مقترحة كاملة (الحصص والتوزيع والأصناف). متابعة؟')) return;
  g.rev = Date.now(); delete c.baseCounts; c.baseCounts = genCounts(c).cn; c.mealDist = genDistAround(c, c.baseCounts, c.eqvBank || {});
  var old = c.plan; A.genEqBuild();
  if (!c.plan || c.plan === old) { g.step = 4; g.es = 3; save(); main(); return; }
  g.step = 5; g.es = 5; save(); main(); window.scrollTo(0, 0); toast('✓ اقتُرحت الخطة كاملة: راجعها ثم أرسلها، وعدّل أي خطوة من الشريط أعلاه');
};
// ---------- ③ الحصص (الجدول التركيبي + التوزيع) و④ الوجبات
function f246Counts(h3, h4) {
  var t = f246Dom(h3), u = f246Dom(h4), a = t.querySelector('.geneqv'), b = u.querySelector('.geneqv'); if (!a || !b) return h3;
  [a, b].forEach(function (x) { f246Rm(x.querySelector('.eqsteps')); f246Rm(x.querySelector('.eqfoot')); [].forEach.call(x.querySelectorAll('h3'), f246Num); });
  f246Rm(b.querySelector('.eqdays')); f246Rm(a.querySelector('.ggs'));
  var hr = document.createElement('div'); hr.className = 'f246sep'; a.appendChild(hr);
  while (b.firstChild) a.appendChild(b.firstChild);
  a.classList.add('f246q'); a.insertAdjacentHTML('beforeend', f246Foot(1, 3, 'الوجبات'));
  return t.innerHTML;
}
function f246Menu(c, h) {
  var t = f246Dom(h), a = t.querySelector('.geneqv'); if (!a) return h;
  f246Rm(a.querySelector('.eqsteps')); f246Rm(a.querySelector('.eqfoot')); f246Rm(a.querySelector('.eqexp')); [].forEach.call(a.querySelectorAll('h3'), f246Num);
  var en = a.querySelector('.g5side .g5en'); if (en) f246Rm(en.closest('.g5card'));
  var all = a.querySelector('[data-a="genAutoAll"]'); if (all) { all.textContent = '↻ أصناف أخرى لكل الوجبات'; all.title = 'يختار أصنافاً مقترحة لكل وجبات اليوم ويثبّتها'; }
  var bt = a.querySelector('[data-a="genEqBuild"]'), bp = bt && bt.closest('p'); if (bp) f246Rm(bp);
  var has = c.plan && c.plan.method === 'eqv' && planOf(c).has;
  var st = has && f246Stale(c), bar = '<div class="f246act" role="toolbar" aria-label="إنهاء قائمة الطعام"><button data-a="f246Go" data-v="4">' + (has && !st ? 'راجع الخطة كما يراها العميل ‹' : '✔ انتهيت: ولّد الخطة وراجعها كما يراها العميل ‹') + '</button><button class="sec" data-a="genBlank">✍ اكتب الخطة يدوياً من الصفر</button>'
    + (has ? (st ? '<span class="f246stale">⚠ عدّلت بعد آخر توليد: تُعاد الخطة من هذه القائمة عند المتابعة</span>' : '<span class="f246ok">✔ الخطة مولّدة من هذه القائمة</span>') : '<small>لا تُولَّد الخطة إلا عند انتهائك من هذه الخطوة؛ أيامها السبعة تتبع هذا التوزيع بالحصص نفسها.</small>') + '</div>';
  var h3 = a.querySelector('h3'); if (h3) h3.insertAdjacentHTML('afterend', bar); else a.insertAdjacentHTML('afterbegin', bar);
  a.classList.add('f246m'); a.insertAdjacentHTML('beforeend', f246Foot(2, 4, 'مراجعة الخطة'));
  return t.innerHTML;
}
genEqv = (function (f) { return function (c, g, T) {
  if (!f246On(c) || !g) return f.apply(this, arguments);
  if ((g.es || 1) < 3) g.es = 3; if (g.es === 6) g.es = 5;
  try {
    if (g.es === 5) return f246Menu(c, f.apply(this, arguments));
    var keep = g.es; g.es = 3; var h3 = f.call(this, c, g, T); g.es = 4; var h4 = f.call(this, c, g, T); g.es = keep; var t = f246Dom(f246Counts(h3, h4)), q = t.querySelector('.geneqv');      // 2.92: البطاقة داخل .geneqv (genPlanStep يحذف ما خارجها)
    if (q) q.insertAdjacentHTML('afterbegin', '<div class="ucard f292free"><button data-a="exStudioOpen" data-v="new">توزيع حر من الصفر</button> اضبط محفظة اليوم واختر الأصناف داخل الوجبات مباشرةً.</div>'); return t.innerHTML;
  } catch (e) { return f.apply(this, arguments); }
}; })(genEqv);
// «＋ وجبة جاهزة» واحد لكل وجبة في جدول التوزيع: البنك أو الذكاء الاصطناعي
genBkHead = (function (f) { return function (c, q) {
  var h = f.apply(this, arguments); if (!f246On(c) || (c.eqvBank || {})[q.i] || h.indexOf('data-a="genBk"') < 0 || h.indexOf('data-a="aiBk"') < 0) return h;
  return '<details class="f246add"><summary>＋ وجبة جاهزة</summary><span>' + h + '</span></details>';
}; })(genBkHead);
genPlanStep = (function (f) { return function (c, g) {
  var h = f.apply(this, arguments); if (!f246On(c)) return h;
  var t = f246Dom(h), es = (g && g.es) || 3; f246Rm(t.querySelector('.genqual'));
  var keepAi = es === 5;      // 2.47 (قرار المالك): «الوجبات» لبناء القائمة فقط؛ صفحات الخطة كما يراها العميل في ⑤
  [].slice.call(t.children).forEach(function (x) { if (x.classList.contains('geneqv') || x.querySelector('.geneqv') || (keepAi && (x.classList.contains('ai176bar') || x.classList.contains('ai176')))) return; f246Rm(x); });
  var ai = t.querySelector('.ai176bar'); if (ai) ai.classList.add('f246ai');
  return t.innerHTML;
}; })(genPlanStep);
// ---------- ⑤ المراجعة والإرسال
genSend = (function (f) { return function (c) {
  var h = f.apply(this, arguments); if (!c) return h; var has = planOf(c).has;
  if (!has) h = h.replace(/<div class="ucard gensend gen-st-ok" data-st="ok"><h3>[^<]*<\/h3>/, '<div class="ucard gensend gen-st-none" data-st="none"><h3>لم تُولَّد الخطة بعد</h3><p><button data-a="' + (f246On(c) ? 'f246Go" data-v="3' : 'genStep" data-v="4') + '">اذهب إلى «الوجبات» ‹</button></p><p class="small">تُولَّد الخطة حين تضغط «انتهيت» في «الوجبات»، فتظهر هنا كما يراها العميل.</p>');
  if (!f246On(c) || !has) return h;
  var q = ''; try { q = genQual(c); } catch (e) { } var pe = ''; try { pe = f246Pages(c); } catch (e) { } var alt = ''; try { alt = '<details class="fold f246alt"><summary>جدول البدائل للعميل (كل بديل = حصة واحدة)</summary>' + genAltStep(c).replace(/<h3>6\. جدول البدائل[\s\S]*?<\/h3>/, '') + '</details>'; } catch (e) { }
  h = h.replace(/<button class="sec" data-a="tab" data-v="plan">[^<]*<\/button>\s*/g, '');      // 2.47: الصفحات معروضة هنا فعلاً؛ لا خروج من المسار للمعاينة
  return pe + q + h + alt;
}; })(genSend);
// ---------- تنظيف تكرارات صغيرة: سطر الشرح مرتين في ①، وترقيم «2. اختر النظام»، ووصف بطاقة الحصص، و«ولّد الخطة أولاً» في المراجعة
genSetup = (function (f) { return function (c) {
  var h = f.apply(this, arguments); if (!f246On(c)) return h;
  return h.replace('<h3>2. اختر النظام</h3>', '<h3>اختر النظام</h3>').replace('بالبدائل: الطاقة ← الماكروز ← الجدول التركيبي ← التوزيع ← قائمة الطعام', 'بالبدائل: الحصص والتوزيع ← قائمة الطعام');
}; })(genSetup);
genSend = (function (f) { return function (c) { var h = f.apply(this, arguments); return c && !planOf(c).has ? h.replace('<p class="small">ولّد الخطة أولاً.</p>', '') : h; }; })(genSend);
// ---------- «متى تُستعمل» لكل معادلة في ① (كان في خطوة «الطاقة» المحذوفة)، وتنبيه «الخطة أقدم من آخر تعديل» في «الوجبات»
function f246Sig(c) { try { return JSON.stringify([c.eqvDays || [], c.eqvPicks || {}, c.eqvWeek || [], genCounts(c).cn, genDist(c)]); } catch (e) { return ''; } }      // بصمة القائمة كلها: الحصص والتوزيع والأصناف والأيام وأيام الأسبوع
function f246Old(c) { var p = c && c.plan; return !!(p && p.method === 'eqv' && !p.blank && !p.eqvV && p.days && p.days.length); }      // وُلّدت قبل «الخطة = التوزيع» (2.47): قد تجمع أنواع اللحوم وتعوّض الدهون فلا تطابق الحصص
function f246Stale(c) { try { if (typeof genStale === 'function' && genStale(c)) return true; if (f246Old(c)) return true; var p = c.plan; return !!(p && p.method === 'eqv' && p.f246sig && p.f246sig !== f246Sig(c)); } catch (e) { return false; } }

// ---------- 2.47 (طلب المالك): ① الاحتياج = «الطاقة» + «نوع النظام» + «توزيع الماكروز» في شاشة واحدة، بدل شبكة الأرقام
function f246Pc(c, T) {      // النسب المعروضة: اليدوية كما هي، وإلا المحسوبة فعلاً من الأهداف (لا تتغير الأرقام بمجرد الفتح)
  if (c.macroMode === 'manual') { var q = function (k, d0) { return Math.round((c[k] == null ? d0 : +c[k]) * 100); }; return [q('choPct', 0.45), q('proPct', 0.25), q('fatPct', 0.3)]; }
  var k = T.kcal || 1, cp = Math.round(T.cho * 4 / k * 100), pp = Math.round(T.pro * 4 / k * 100); return [cp, pp, Math.max(0, 100 - cp - pp)];
}
g171Need = (function (f) { return function (c) {
  var T = g171T(c); if (!f246On(c) || !T || !(+c.weight > 0)) return f.apply(this, arguments);
  var BM = E.bmrOf(ec(c)), fid = c.bmrF || 'mifflin', q0 = E.BMRF.filter(function (q) { return q[0] === fid; })[0] || E.BMRF[0];
  var rest = ''; try { var t = f246Dom(targetsBox(c)); f246Rm(t.querySelector('.t')); [].forEach.call(t.querySelectorAll('.tgx'), f246Rm); rest = t.innerHTML; } catch (e) { }
  var P = f246Pc(c, T), cp = P[0], pp = P[1], fp = P[2], wt = +c.weight;
  var row = function (k, l, p, div) { return '<tr class="f246r-' + k + '"><td><b><i class="f246dot" aria-hidden="true"></i>' + l + '</b></td><td><input type="range" class="gsl gsl-' + k + '" min="0" max="80" step="1" data-gm="' + k + '" value="' + p + '" aria-label="' + l + ' %"><input type="number" class="n" min="0" max="100" step="1" data-gm="' + k + '" value="' + p + '" aria-label="' + l + ' % رقم"> %</td><td>' + Math.round(T.kcal * p / 100) + '</td><td><b>' + Math.round(T.kcal * p / 100 / div) + '</b> جم' + (wt ? '<small class="f246gk">' + (T.kcal * p / 100 / div / wt).toFixed(1) + ' /كجم</small>' : '') + '</td><td>' + (wt ? (T.kcal * p / 100 / div / wt).toFixed(1) : '—') + '</td></tr>'; };
  var mm = '<div class="row">' + sel('macroMode', 'طريقة الماكروز', ['auto_pf', 'auto_pc', 'manual'], function (o) { return [o, E.MODES[o]]; }) + fld('proGkg', 'بروتين g/kg', 'number', 'step="0.1"') + fld('proGkgOb', 'بروتين السمنة g/kg معدّل', 'number', 'step="0.1" placeholder="1.3"') + fld('bf', 'نسبة الدهون % (اختياري)', 'number', 'step="0.1"') + '</div><label class="chk"><input type="checkbox" data-bf="proActual" ' + (c.proRef === 'actual' ? 'checked' : '') + '>البروتين على الوزن الفعلي حتى مع السمنة</label>';
  return '<div class="ucard g171need f246need"><h3>① الاحتياج</h3><p class="small">هنا تُحسب السعرات وتوزيع الماكروز مرة واحدة، وتُستعمل في كل الخطوات التالية.</p>' + (typeof genImportBtn === 'function' ? genImportBtn(c) : '')
    + '<section class="f246blk"><h4>الطاقة</h4><div class="row"><div><label for="f246_bmrF">المعادلة</label><select id="f246_bmrF" data-f="bmrF">' + E.BMRF.map(function (q) { return '<option value="' + q[0] + '"' + (fid === q[0] ? ' selected' : '') + '>' + q[1] + '</option>'; }).join('') + '</select><small class="eqwhen f246when"' + (q0[3] ? ' title="المرجع: ' + esc(q0[3]) + '"' : '') + '>' + esc(q0[2] || '') + (q0[3] ? ' <abbr class="f246ref" title="' + esc(q0[3]) + '">المرجع</abbr>' : '') + '</small></div>'
    + sel('goal', 'الهدف', D.settings.goals.map(function (a) { return a[0]; })) + fld('kcalManual', 'سعرات يدوية (اختياري)', 'number')
    + '<div><label class="chk"><input type="checkbox" data-bf="eta"' + (c.eta ? ' checked' : '') + '> تأثير الهضم 10%</label><small class="eqwhen">معطّل افتراضياً: معاملات النشاط تشمله، فلا يُحسب مرتين.</small></div></div>'
    + (BM && BM.note ? '<p class="warn small">⚠ ' + esc(BM.note) + '</p>' : '')
    + '<div class="f246kpi"><p class="eqbig"><b class="cnt" data-to="' + Math.round(T.kcal) + '">' + Math.round(T.kcal) + '</b> سعرة <small>يومياً</small></p><div class="tgx small">ℹ ' + esc(E.explain(T, c)) + (c.eta ? ' (مع تأثير الهضم 10%)' : '') + '</div></div>'
    + (rest ? '<div class="f246notes">' + rest + '</div>' : '') + g171Rate(c, T) + g171DrugHtml(c) + (typeof genDietBox === 'function' ? '<div class="f246diet">' + genDietBox(c) + '</div>' : '') + '</section>'
    + '<section class="f246blk"><h4>توزيع الماكروز <small>(' + Math.round(T.kcal) + ' سعرة' + (c.macroMode === 'manual' ? ' — يدوي' : ' — ' + esc(E.MODES[c.macroMode] || 'تلقائي') + '؛ حرّك أي نسبة لتعديلها') + ')</small></h4>' + '<div class="f246mxw">' + genRing(cp, pp, fp, T.kcal)
    + '<table class="st gentbl f246mx"><tr><th>الماكرو</th><th>النسبة</th><th>سعرات</th><th>جرامات</th><th>جم/كجم</th></tr>' + row('choPct', 'الكربوهيدرات', cp, 4) + row('proPct', 'البروتين', pp, 4) + row('fatPct', 'الدهون', fp, 9)
    + '<tr><td>المجموع</td><td colspan="4">' + (cp + pp + fp === 100 ? '<span class="ad st-ok">✓ 100%</span>' : '<span class="ad st-block">' + (cp + pp + fp) + '%: يجب أن يكون 100%</span>') + '</td></tr></table></div>'
    + '<details class="fold g171mm"' + (S.mxOpen ? ' open' : '') + ' data-fold="mxOpen"><summary>⚙ إعدادات متقدمة — طريقة الحساب التلقائي ونسبة الدهون</summary>' + mm + '</details></section>'
    + '<p class="genfoot"><button data-a="genStep" data-v="2">التالي: النظام والشكل ‹</button></p></div>';
}; })(g171Need);
(function () {      // أول تعديل يدوي لنسبة: تُثبَّت النسبتان الأخريان على المعروض (لا تقفز إلى الافتراضي)، ثم يكمل معالج data-gm الأصلي
  var seed = function (e) { var t = e.target; if (!t || !t.dataset || !t.dataset.gm || !t.closest || !t.closest('.f246need')) return; var c = cur(); if (!c || c.macroMode === 'manual') return; var T = g171T(c); if (!T) return; var P = f246Pc(c, T); c.choPct = P[0] / 100; c.proPct = P[1] / 100; c.fatPct = P[2] / 100; };
  window.addEventListener('change', seed, true);
  document.addEventListener('change', function (e) { var t = e.target; if (!t || !t.dataset || !t.closest || !t.closest('.f246need')) return; if (t.dataset.f || t.dataset.bf) setTimeout(main, 0); });
})();

genSetup = (function (f) { return function (c) { var h = f.apply(this, arguments); return f246On(c) ? h.replace('<h3>نوع النظام الغذائي</h3>', '<h3>الوجبات اليومية</h3>') : h; }; })(genSetup);
// ---------- بعد التوليد من ④: تُعرض الخطة في ⑤ «مراجعة الخطة كما يراها العميل»
setTimeout(function () { A.genEqBuild = (function (f) { return function () {      // بعد تعريف genEqBuild في gen_ui (كما في diets_ui)
  var c = cur(), before = c && c.plan, r = f.apply(this, arguments); c = cur();
  try { if (c && c.plan && c.plan !== before && c.plan.method === 'eqv') { c.plan.f246sig = f246Sig(c); save(); } } catch (e) { }      // تُحفظ بصمة القائمة وقت التوليد
  try { if (f246On(c) && c.plan && c.plan !== before) { var g = genOf(c); if (g.step === 4 && (g.es || 3) >= 5) { g.step = 5; save(); main(); window.scrollTo(0, 0); } } } catch (e) { }
  return r;
}; })(A.genEqBuild); }, 0);

// ---------- 2.47 (قرار المالك): ⑤ «مراجعة الخطة كما يراها العميل» — تُولَّد الخطة فقط عند الانتهاء من «الوجبات»
F246.V[4] = 'مراجعة الخطة كما يراها العميل';
function f246Pages(c) {
  var h = typeof planEdit === 'function' ? planEdit(c) : ''; if (!h) return '';
  h = h.replace('<div class="ucard genedit"><h3>✎ عدّل الخطة هنا</h3>', '<div class="ucard genedit f246pages"><h3>مراجعة الخطة كما يراها العميل</h3>')
    .replace('اختر اليوم وعدّل الأصناف والكميات في مكانها، ثم انتقل إلى الإرسال.', 'هذه صفحات الخطة كما ستصل إلى العميل، بالحصص نفسها التي وزّعتها. اختر اليوم وعدّل الأصناف والكميات في مكانها، ثم أرسلها من أسفل الصفحة.');
  return (f246Stale(c) ? '<div class="chkb st-warn f246st5">⚠ ' + (f246Old(c) ? 'وُلّدت هذه الخطة بإصدار سابق، فقد لا تطابق الحصص التي وزّعتها (مثلاً «متوسط الخطة» أقل من «حسب الحصص»).' : 'عدّلت الحصص أو قائمة الطعام بعد توليد هذه الخطة.') + ' <button data-a="f246Regen">↻ أعد توليدها من القائمة الحالية</button></div>' : '') + h;
}
A.f246Regen = function () { var c = cur(); if (!c) return; if (c.plan && !confirm('تُعاد الخطة من قائمة الطعام الحالية، وتُستبدل تعديلاتك في صفحات الأيام. متابعة؟')) return; A.genEqBuild(); };
A.f246Go = (function (f) { return function (i) {      // من «الوجبات» إلى ⑤ = «انتهيت»: تُولَّد الخطة إن لم تكن، أو إن كانت أقدم من القائمة
  var c = cur(); if (!c || +i !== 4 || !f246On(c)) return f(i); var g = genOf(c);
  if (g.step === 4 && (g.es || 3) >= 5 && !(c.plan && c.plan.blank)) {      // من «الوجبات» فقط (لا من «الحصص» ولا من شريط الخطوات في خطوة سابقة)
    var has = c.plan && c.plan.method === 'eqv' && planOf(c).has, st = has && f246Stale(c);
    if (!has || st) { if (st && !confirm('عدّلت بعد آخر توليد: تُعاد الخطة من قائمة الطعام الحالية، وتُستبدل تعديلاتك في صفحات الأيام. متابعة؟')) return; var old = c.plan; A.genEqBuild(); c = cur(); if (!c.plan || c.plan === old) return; }
  }
  return f(i);
}; })(A.f246Go);
setTimeout(function () { A.genBlank = (function (f) { return function () { var r = f.apply(this, arguments), c = cur(); try { if (f246On(c) && c.plan && c.plan.blank) { var g = genOf(c); g.step = 5; save(); main(); window.scrollTo(0, 0); } } catch (e) { } return r; }; })(A.genBlank); }, 0);      // «من الصفر» يُكتب في صفحات ⑤
