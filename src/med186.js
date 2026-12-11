// ================= 1.86 «💊 صورة الأدوية» — طلب المالك 2026-11-28 (النظام الهجين المعتمد)
// العميل يصوّر علب أدويته في «زنها» (صورة واحدة) ← تصل مشفّرة ← هنا تُحلَّل تلقائياً بلا ضغطة:
//   1) قراءة العلب بالصورة (المحطة mode: meds): الاسم كما على العلبة، والمادة الفعالة، والتركيز، والنوع، ودرجة الثقة؛
//   2) لكل منتج: /v1/meds/info (RxNorm ← نشرة FDA الرسمية ← تلخيص عربي من النشرة فقط؛ وبلا نشرة: من الذكاء الاصطناعي ويُعلَّم).
// تظهر بطاقة «🧠 تحليل الأدوية» في شات «زنها» للأخصائي، وتُحفظ في الملف الطبي «💊 الأدوية والمكملات» (c.med.meds)، وتغذّي «تنبيهات الأدوية» في التوليد.
// الأخصائي وحده يرى التحليل؛ والعميل يرى «وصلت لأخصائيك» فقط. ويصوّر الأخصائي العلب بنفسه من الملف الطبي، أو يضيف دواءً باسمه.
// جدول التداخلات الغذائية المهمة (MED186_REF) مسودة بانتظار اعتماد المالك: لا يظهر قبل الاعتماد (MED186_REF_OK).
var MD186 = { busy: {} }, MED186_REF_OK = false, MED186_REF = [];      // يُملأ بعد اعتماد المالك (docs/med186_food_interactions_draft.md)
function md186M(c) { c.med = c.med || { visits: [], labs: [] }; c.med.meds = c.med.meds || []; c.med.medph = c.med.medph || []; return c.med; }
function md186Uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
function md186ByMed(id) { var o = null; (S.clients || []).forEach(function (c) { if (!o && c.med && (c.med.meds || []).some(function (e) { return e.id === id; })) o = c; }); return o || cur(); }      // الشات قد لا يحدد «العميل الحالي»
function md186Find(phId) { var o = null; (S.clients || []).forEach(function (c) { if (!o && c.med && (c.med.medph || []).some(function (q) { return q.id === phId; })) o = c; }); return o; }
// ---------- الاستلام من «زنها»
hxIn = (function (f) { return function (c, p) {
  if (p && p.t === 'medph' && typeof p.img === 'string' && p.img.length < 300000 && /^[A-Za-z0-9+/=]+$/.test(p.img) && p.id) {
    var M = md186M(c), x = c.hx, id = String(p.id).slice(0, 24); if (M.medph.some(function (q) { return q.id === id; })) return 0;
    M.medph = M.medph.concat([{ id: id, ts: p.ts || Date.now(), img: 'data:image/jpeg;base64,' + p.img, from: 'zenha' }]).slice(-10);
    x.msgs = (x.msgs || []).concat([{ from: 'c', t: '💊 صورة أدوية [' + id + ']', ts: p.ts || Date.now(), medph: id }]).slice(-300); x.unread = (x.unread || 0) + 1;
    toast('💊 ' + (c.name || x.label || '') + ' أرسل صورة أدويته — جارٍ التحليل'); setTimeout(function () { md186Analyze(c, id); }, 30); return 1;
  }
  return f.apply(this, arguments);
}; })(hxIn);
// ---------- التحليل التلقائي
function md186Linked() { return typeof HX !== 'undefined' && HX.st && HX.st.ident && typeof hxFetch === 'function'; }
function md186Info(c, e) {
  e.st = 'busy'; return hxFetch('POST', '/v1/meds/info', { generic: e.generic || e.name, kind: e.kind }, true)
    .then(function (j) { if (!j || !j.ok) throw new Error((j && (j.reason || j.error)) || 'تعذّر'); e.info = { class: j.class, how: j.how, take: j.take, food: j.food || [], weight: j.weight || {}, glucose: j.glucose || '', nutrients: j.nutrients || [], plan: j.plan || [] }; e.src = j.src; e.link = j.link || ''; e.ing = j.ing || ''; e.st = 'ok'; })
    .catch(function (er) { e.st = 'err'; e.err = er.message || 'تعذّر'; });
}
function md186Analyze(c, phId) {
  var M = md186M(c), ph = M.medph.filter(function (q) { return q.id === phId; })[0]; if (!ph || MD186.busy[phId]) return Promise.resolve();
  if (!md186Linked()) { ph.err = 'اربط «زنها Pro» بالمحطة لتحليل الصورة'; return Promise.resolve(); }
  MD186.busy[phId] = 1; ph.err = ''; try { main(); } catch (e) { }
  var b64 = String(ph.img).split(',')[1] || '', mime = (/^data:([^;]+);/.exec(ph.img) || [])[1] || 'image/jpeg';
  return hxFetch('POST', '/v1/ai/food', { mode: 'meds', img: b64, mime: mime }, true).then(function (j) {
    if (!j || !j.ok) throw new Error((j && (j.reason || j.error)) || 'لم أجد أدوية واضحة في الصورة');
    M.meds = M.meds.filter(function (e) { return e.ph !== phId; });      // إعادة التحليل تستبدل نتائج الصورة نفسها
    var L = j.items.map(function (it) { return { id: md186Uid('d'), ph: phId, at: ph.ts, from: ph.from, name: it.name, generic: it.generic, strength: it.strength, form: it.form, kind: it.kind, conf: it.conf, st: it.conf === 'low' && !it.generic ? 'low' : 'wait' }; });
    M.meds = M.meds.concat(L); persist(c); main();
    return L.filter(function (e) { return e.st === 'wait'; }).reduce(function (p, e) { return p.then(function () { return md186Info(c, e).then(function () { persist(c); main(); }); }); }, Promise.resolve());
  }).catch(function (er) { ph.err = er.message || 'تعذّر التحليل'; }).then(function () { delete MD186.busy[phId]; persist(c); main(); });
}
// ---------- البطاقة (في الشات وفي الملف الطبي)
var MD186_DO = { avoid: ['⛔', 'يُتجنب'], space: ['⏱', 'يُفصل عنه بوقت'], limit: ['↓', 'يُقلَّل'], steady: ['⚖', 'تُثبَّت كميته يومياً'] };
function md186Item(e) {
  var kind = { drug: '💊 دواء', supp: '🧴 مكمّل', herb: '🌿 عشب' }[e.kind] || '💊', head = '<b>' + esc(e.name || e.generic) + '</b>' + (e.generic && e.generic.toLowerCase() !== String(e.name || '').toLowerCase() ? ' <small dir="ltr">' + esc(e.generic) + '</small>' : '') + (e.strength ? ' <small>' + esc(e.strength) + '</small>' : '') + ' <span class="md186k">' + kind + '</span>';
  if (e.st === 'low') return '<div class="md186i low">' + head + '<p class="warn small">⚠ لم أتعرّف عليه بثقة. اكتب اسمه أو مادته الفعالة:</p><p class="md186fx"><input id="md186fx_' + e.id + '" aria-label="اسم الدواء" placeholder="مثلاً: Glucophage أو metformin"><button class="sm" data-a="md186Fix" data-v="' + e.id + '">ابحث</button></p></div>';
  if (e.st === 'busy' || e.st === 'wait') return '<div class="md186i">' + head + '<p class="small dim">⏳ جارٍ جلب معلوماته من النشرة الرسمية…</p></div>';
  if (e.st === 'err') return '<div class="md186i">' + head + '<p class="small warn">⚠ ' + esc(e.err || 'تعذّر') + ' <button class="link" data-a="md186Re" data-v="' + e.id + '">↻ أعد المحاولة</button></p></div>';
  var ref = typeof G171_DRUG !== 'undefined' ? G171_DRUG.filter(function (r) { return r[0].test([e.name, e.generic, e.ing].join(' ')); }) : [];      // الجدول المعتمد من المالك (1.71) شبكة أمان تظهر دائماً
  var refH = ref.map(function (r) { return '<p class="md186ref">✓ <b>مرجع معتمد — ' + esc(r[1]) + ':</b> ' + esc(r[2]) + (r[3] ? ' <small class="dim">(' + esc(r[3]) + ')</small>' : '') + '</p>'; }).join('');
  var I = e.info || {}, W = I.weight || {}, src = e.src === 'label' ? '<a class="md186s ok" href="' + esc(e.link || '#') + '" target="_blank" rel="noopener">✓ من النشرة الرسمية (FDA)</a>' : '<span class="md186s ai">ذكاء اصطناعي — راجعه</span>';
  return '<details class="md186i"><summary>' + head + (I.class ? ' <small class="dim">· ' + esc(I.class) + '</small>' : '') + '</summary>'
    + refH + (I.how ? '<p><b>كيف يعمل:</b> ' + esc(I.how) + '</p>' : '') + (I.take ? '<p><b>مع الطعام:</b> ' + esc(I.take) + '</p>' : '')
    + (I.food && I.food.length ? '<ul class="md186f">' + I.food.map(function (f) { var d = MD186_DO[f.do] || MD186_DO.limit; return '<li><span title="' + d[1] + '">' + d[0] + '</span> <b>' + esc(f.x) + '</b>: ' + esc(f.why) + '</li>'; }).join('') + '</ul>' : '')
    + (W.note ? '<p><b>الوزن والشهية:</b> ' + ({ up: '↑ ', down: '↓ ', neutral: '' }[W.dir] || '') + esc(W.note) + '</p>' : '') + (I.glucose ? '<p><b>سكر الدم:</b> ' + esc(I.glucose) + '</p>' : '')
    + (I.nutrients && I.nutrients.length ? '<p><b>المغذيات:</b> ' + I.nutrients.map(esc).join('؛ ') + '</p>' : '') + (I.plan && I.plan.length ? '<p class="md186p"><b>💡 لخطتك:</b> ' + I.plan.map(esc).join('؛ ') + '</p>' : '')
    + '<p class="small">' + src + '</p></details>';
}
function md186Card(c, phId) {
  var M = md186M(c), ph = M.medph.filter(function (q) { return q.id === phId; })[0]; if (!ph) return '<span class="small">💊 صورة أدوية</span>';
  var L = M.meds.filter(function (e) { return e.ph === phId; }), busy = MD186.busy[phId];
  return '<div class="md186"><img class="md186img" src="' + ph.img + '" alt="صورة الأدوية" loading="lazy"><div class="md186b"><b>🧠 تحليل الأدوية</b>' + (busy && !L.length ? '<p class="small dim">⏳ جارٍ قراءة العلب…</p>' : '')
    + (ph.err ? '<p class="small warn">⚠ ' + esc(ph.err) + ' <button class="link" data-a="md186Again" data-v="' + phId + '">↻ أعد التحليل</button></p>' : '') + L.map(md186Item).join('')
    + (L.length ? '<p class="small dim md186dis">معلومة مساعدة للأخصائي، لا تغني عن الطبيب أو الصيدلي. حُفظت في الملف الطبي ← «💊 الأدوية والمكملات».</p>' : '') + '</div></div>';
}
var MD186_RX = /💊 صورة أدوية \[([A-Za-z0-9]+)\]/g;
chThread = (function (f) { return function (c) { var h = f.apply(this, arguments); return h.indexOf('💊 صورة أدوية [') < 0 ? h : h.replace(MD186_RX, function (m, id) { return md186Card(md186Find(id) || c, id); }); }; })(chThread);
hxThread = (function (f) { return function (msgs) { var h = f.apply(this, arguments); return h.indexOf('💊 صورة أدوية [') < 0 ? h : h.replace(MD186_RX, function (m, id) { var c = md186Find(id); return c ? md186Card(c, id) : m; }); }; })(hxThread);
// ---------- الملف الطبي: «💊 الأدوية والمكملات» + تصوير الأخصائي + إضافة يدوية
medTab = (function (f) { return function (c) {
  var h = f.apply(this, arguments), M = md186M(c), L = M.meds.slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
  var sec = '<section class="ucard md186sec" aria-labelledby="md186h"><h3 id="md186h">💊 الأدوية والمكملات <small class="dim">(' + L.length + ')</small></h3>'
    + '<p class="genfoot"><button class="sec sm" data-a="md186Cam">📷 صوّر الأدوية</button> <input id="md186add" aria-label="اسم دواء أو مكمّل" placeholder="أو اكتب اسم دواء أو مكمّل"> <button class="sec sm" data-a="md186Add">＋ أضف</button></p>'
    + (L.length ? '<div class="md186list">' + L.map(function (e) { return '<div class="md186row">' + md186Item(e) + '<button class="r sm md186x" data-a="md186Del" data-v="' + e.id + '" aria-label="حذف ' + esc(e.name || e.generic) + '">✕</button></div>'; }).join('') + '</div>'
      : '<p class="small dim">لا أدوية بعد. يصوّرها العميل من «زنها» («💊 صوّر أدويتك»)، أو صوّرها أنت، أو أضفها باسمها.</p>')
    + '<p class="small dim">التحليل للأخصائي فقط: من النشرة الرسمية (FDA) حين توجد، وإلا من الذكاء الاصطناعي ويُعلَّم. لا يغني عن الطبيب أو الصيدلي.</p></section>';
  return h + sec + (typeof ciSupp === 'function' ? ciSupp(c) : '');      // 2.74 «💊 المكملات والأعشاب المرشّحة» جنبها (كانت في «الحضور»)
}; })(medTab);
function md186Shrink(file) { return new Promise(function (res, rej) { var fr = new FileReader(), im = new Image(); im.onload = function () { var k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height); var q = 0.82, u = cv.toDataURL('image/jpeg', q); while (u.length > 290000 && q > 0.4) { q -= 0.12; u = cv.toDataURL('image/jpeg', q); } res(u); }; im.onerror = function () { rej(new Error('تعذّر فتح الصورة')); }; fr.onload = function () { im.src = fr.result; }; fr.readAsDataURL(file); }); }
A.md186Cam = function () { var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment'); inp.id = 'md186file'; inp.style.display = 'none'; document.body.appendChild(inp); inp.onchange = function () { var file = inp.files && inp.files[0]; inp.remove(); if (file) A.md186Img(file); }; inp.click(); };
A.md186Img = function (file) { var c = cur(); if (!c) return; return md186Shrink(file).then(function (u) { var M = md186M(c), id = md186Uid('p'); M.medph = M.medph.concat([{ id: id, ts: Date.now(), img: u, from: 'pro' }]).slice(-10); persist(c); main(); return md186Analyze(c, id); }).catch(function (e) { toast('⚠ ' + e.message); }); };
A.md186Add = function () { var c = cur(), el = document.getElementById('md186add'), n = el && el.value.trim(); if (!c || !n) { toast('اكتب اسم الدواء'); return; } var e = { id: md186Uid('d'), ph: '', at: Date.now(), from: 'pro', name: n, generic: /^[A-Za-z]/.test(n) ? n : '', strength: '', form: '', kind: /فيتامين|مكمل|أوميجا|زنك|ماغنيسيوم|حديد|كالسيوم/.test(n) ? 'supp' : 'drug', conf: 'high', st: 'wait' }; md186M(c).meds.push(e); persist(c); main(); md186Info(c, e).then(function () { persist(c); main(); }); };
A.md186Fix = function (id) { var c = md186ByMed(id), el = document.getElementById('md186fx_' + id), n = el && el.value.trim(); if (!c || !n) return; var e = md186M(c).meds.filter(function (x) { return x.id === id; })[0]; if (!e) return; e.name = e.name && e.name !== '???' ? e.name : n; e.generic = n; e.conf = 'high'; e.st = 'wait'; main(); md186Info(c, e).then(function () { persist(c); main(); }); };
A.md186Re = function (id) { var c = md186ByMed(id), e = c && md186M(c).meds.filter(function (x) { return x.id === id; })[0]; if (!e) return; md186Info(c, e).then(function () { persist(c); main(); }); main(); };
A.md186Again = function (ph) { var c = md186Find(ph) || cur(); if (c) md186Analyze(c, ph); };
A.md186Del = function (id) { var c = cur(); if (!c) return; var M = md186M(c); M.meds = M.meds.filter(function (x) { return x.id !== id; }); persist(c); main(); };
// ---------- تنبيهات الأدوية في التوليد: الأسماء المحفوظة تُضاف تلقائياً لنص الأدوية
if (typeof g171MedsText === 'function') g171MedsText = (function (f) { return function (c) { var t = f.apply(this, arguments), L = c && c.med && c.med.meds ? c.med.meds.map(function (e) { return [e.name, e.generic, e.ing].filter(Boolean).join(' '); }) : []; return [t].concat(L).filter(Boolean).join(' \n '); }; })(g171MedsText);
if (typeof window !== 'undefined') window.MD186 = Object.assign(MD186, { card: md186Card, analyze: md186Analyze, drugs: function (c) { return typeof g171Drugs === 'function' ? g171Drugs(c).map(function (r) { return r[1]; }) : []; } });
