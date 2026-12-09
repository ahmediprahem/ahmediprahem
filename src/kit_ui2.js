// ================= 2.50 «الإبداع والسوشيال» — أدوات المحتوى (تُلحق بـ app.js بعد kit_ui.js)
// قبل وبعد، انتصارات بعيدة عن الميزان، وصفة (بوست وكاروسيل)، كارت رأي، حصاد الشهر، ستوري تصويت وخرافة.
// تعمل على عملاء النظام (البيانات تُسحب من «زنها» والزيارات) وعلى «عملاء من خارج النظام» يضيفهم الأخصائي بنفسه
// بصورهم (بالوجه عادي) وقياساتهم وآرائهم. لا وعود بنزول وزن في مدة محددة، والسطر الثابت «النتائج بتختلف» على قبل/بعد.
var K2 = { ba: null, nsv: null, rcp: null, tst: null, mon: null, st: null, pp: null, rv: 0 };
var K2_TABS = [['ba', '🔁 قبل وبعد'], ['nsv', '🏅 انتصارات'], ['rcp', '🥗 وصفة'], ['tst', '💬 كارت رأي'], ['mon', '📊 حصاد الشهر'], ['st', '📱 ستوري'], ['pp', '👥 عملاء من خارج النظام']];
var K2_NSV = [['👖', 'رجعت تلبس هدومها القديمة', 'المقاس اتغيّر قبل الميزان'], ['😴', 'نومها اتظبط', 'نوم متواصل وصحيان بنشاط'], ['⚡', 'طاقة طول اليوم', 'من غير هبوط بعد الضهر'], ['🚶', 'خطوات أكتر كل يوم', 'الحركة بقت عادة'], ['💧', 'شرب المية بقى عادة', 'هدف المية اليومي اتحقق'], ['🩸', 'تحاليل أحسن', 'الأرقام اتحسنت في التحليل الأخير'], ['🍽', 'أكل بوعي', 'من غير حرمان ولا ذنب'], ['🧘', 'مزاج أهدى', 'علاقة أهدى مع الأكل'], ['💪', 'قوة وتحمّل', 'التمرين بقى أسهل']];
var K2_POLL = [['بتفطر على إيه أول حاجة؟', ['تمر ومية', 'عصير قمر الدين', 'على طول الأكل'], 'ابدأ بـ٣ تمرات وكوباية مية، واستنى شوية قبل الأكل الأساسي.', '🌙 سؤال رمضان'], ['أكتر وجبة بتتعبك في الالتزام؟', ['الفطار', 'الغدا', 'العشا'], 'خطط للوجبة الصعبة من الليلة اللي قبلها، والنص الصعب بيعدّي.', '🤔 سؤال الأسبوع'], ['بتشرب كام كوباية مية في اليوم؟', ['أقل من ٤', 'من ٤ لـ ٨', 'أكتر من ٨'], 'خلي جنبك زجاجة مية طول اليوم، وعلّم عليها مواعيد.', '💧 تحدي المية']];
var K2_MYTH = [['الأكل بعد ٨ بالليل بيتخزن دهون', 'جسمك بيحسب إجمالي اللي أكلته في اليوم، مش الساعة. المهم الكمية ونوع الأكل، وإنك تاكل قبل النوم بوقت كفاية عشان معدتك ترتاح.'], ['العيش البلدي بيتخن', 'مفيش أكلة لوحدها بتتخن. العيش البلدي فيه ألياف، والمهم الكمية المناسبة لاحتياجك جوه نظام متوازن.'], ['لازم تقطع الكارب عشان تخس', 'الكارب مصدر طاقة مهم. الفكرة في نوعه وكميته، والنظام المتوازن بيستمر أكتر من الحرمان.'], ['السلطة لوحدها عشا مثالي', 'السلطة ممتازة، بس محتاجة بروتين معاها عشان تشبعك وتحافظ على عضلاتك.']];
function k2Ppl() { return S.settings.kitPeople || (S.settings.kitPeople = []); }
function k2Save() { saveSettings(); }
function k2Id() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
function k2Day(ts) { var d = new Date(ts || Date.now()); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function k2Ts(day) { return new Date((day || k2Day()) + 'T12:00').getTime(); }
// مصدر موحّد: «c:كود» عميل في النظام، «x:معرّف» عميل من خارج النظام
function k2Srcs() {
  return S.clients.map(function (c) { return ['c:' + c.code, (c.name || c.code) + (c.hx && c.hx.cid ? ' 📲' : '')]; }).concat(k2Ppl().map(function (p) { return ['x:' + p.id, (p.name || 'بدون اسم') + ' ✎']; }));
}
function k2Src(key) {
  key = String(key || ''); var t = key.slice(0, 2), id = key.slice(2);
  if (t === 'x:') { var p = k2Ppl().filter(function (q) { return q.id === id; })[0]; if (!p) return null; return { key: key, ext: 1, p: p, name: p.name || '', sex: p.sex || '', goal: p.goal || '', start: p.start ? k2Ts(p.start) : 0, photos: (p.photos || []).slice(), meas: (p.meas || []).slice().sort(function (a, b) { return a.ts - b.ts; }), reviews: p.reviews || [], ok: true }; }
  var c = kitClient(id); if (!c) return null; var x = c.hx || {}, M = [];
  (x.inb || []).forEach(function (r) { M.push({ ts: r.ts, w: r.w, fat: r.fat, mus: r.mus }); });
  (x.checks || []).forEach(function (r) { M.push({ ts: r.ts, w: r.w, waist: r.waist }); });
  (x.meas || []).forEach(function (r) { M.push({ ts: r.ts, waist: r.waist }); });
  ((c.med && c.med.visits) || []).forEach(function (v) { if (v.w || v.waist || v.bf || v.mm) M.push({ ts: k2Ts(v.d), w: +v.w || null, waist: +v.waist || null, fat: +v.bf || null, mus: +v.mm || null }); });
  M.sort(function (a, b) { return a.ts - b.ts; });
  var ph = (x.bodies || []).map(function (b) { return { id: b.id, ts: b.ts, img: b.img, pub: b.pub }; }).concat((c.kitPhotos || []).map(function (b) { return { id: b.id, ts: b.ts, img: b.img, own: 1 }; })).sort(function (a, b) { return a.ts - b.ts; });
  return { key: key, c: c, name: c.name || '', sex: c.sex || '', goal: c.goal || '', start: c.created || 0, photos: ph, meas: M, reviews: [], ok: false };
}
function k2Fem(s) { return !!s && s.sex === 'أنثى'; }
function k2First(s, ini) { var n = String((s && s.name) || '').trim(); return ini ? KitArt.initials(n) : n.split(/\s+/)[0] || ''; }
function k2Weeks(s) { var t0 = s.start || (s.meas[0] && s.meas[0].ts) || (s.photos[0] && s.photos[0].ts); return t0 ? Math.max(1, Math.round((Date.now() - t0) / 6048e5)) : 0; }
function k2First2(M, k) { var a = M.filter(function (r) { return r[k] != null && r[k] !== ''; }); return a.length > 1 ? [a[0][k], a[a.length - 1][k]] : null; }
function k2Num(v) { return KitArt.ar((Math.round(v * 10) / 10).toString().replace(/\.0$/, '')).replace('.', '٫'); }
function k2Stats(s) {                                               // أهم التغيّرات: الوسط ثم الدهون ثم العضل ثم الوزن
  var M = s.meas, out = [], d;
  if ((d = k2First2(M, 'waist'))) out.push([(d[1] - d[0] > 0 ? '↑ ' : '↓ ') + k2Num(Math.abs(d[1] - d[0])) + ' سم', 'محيط الوسط']);
  if ((d = k2First2(M, 'fat'))) out.push([(d[1] - d[0] > 0 ? '↑ ' : '↓ ') + k2Num(Math.abs(d[1] - d[0])) + '٪', 'نسبة الدهون']);
  if ((d = k2First2(M, 'mus'))) out.push([(d[1] - d[0] > 0 ? '↑ ' : '↓ ') + k2Num(Math.abs(d[1] - d[0])) + ' كجم', 'كتلة عضلية']);
  if (out.length < 3 && (d = k2First2(M, 'w'))) out.push([(d[1] - d[0] > 0 ? '↑ ' : '↓ ') + k2Num(Math.abs(d[1] - d[0])) + ' كجم', 'الوزن']);
  while (out.length < 3) out.push(['', '']); return out.slice(0, 3);
}
function k2Opts(sel, empty) { return '<option value="">' + (empty || '— اختر عميلاً —') + '</option>' + k2Srcs().map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === sel ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
function k2Prev(k, tall) { return '<div class="ucard kitprev' + (tall ? ' kitprevt' : ' kitprevc') + '"><img data-k2prev="' + k + '" alt="معاينة"><div class="kitacts"><button data-a="k2Out" data-v="' + k + '|jpg">⬇ صورة</button><button class="sec" data-a="k2Out" data-v="' + k + '|share">' + IC('send') + ' مشاركة</button>' + (k === 'rcp' ? '<button class="sec" data-a="k2Out" data-v="rcp|car">🎞 كاروسيل (٣ صور)</button>' : '') + '</div></div>'; }
function k2Thumbs(s, sel, k) {
  if (!s) return ''; var P = s.photos; if (!P.length) return '<p class="small">لا توجد صور بعد. ' + (s.ext ? 'أضف صوراً من «عملاء من خارج النظام».' : 'تصل صور التقدم من «زنها»، أو أضف صورة من جهازك:') + '</p>' + (s.ext ? '' : '<input type="file" accept="image/*" data-k2up="' + esc(s.key) + '">');
  return '<div class="k2ph">' + P.map(function (p) { var i = sel.indexOf(p.id); return '<button class="k2t' + (i >= 0 ? ' on' : '') + '" data-a="k2Ph" data-v="' + k + '|' + esc(p.id) + '"><img src="' + p.img + '" alt=""><small>' + (i === 0 ? 'قبل • ' : i === 1 ? 'بعد • ' : '') + new Date(p.ts).toLocaleDateString('ar-EG') + '</small></button>'; }).join('') + '</div>' + (s.ext ? '' : '<p class="small">أو أضف صورة من جهازك: <input type="file" accept="image/*" data-k2up="' + esc(s.key) + '"></p>');
}
function k2Inp(k, f, v, ph, ml) { return '<input data-k2f="' + k + '|' + f + '" maxlength="' + (ml || 60) + '" value="' + esc(v == null ? '' : v) + '" placeholder="' + esc(ph || '') + '">'; }
function k2Txt(k, f, v, rows, ph) { return '<textarea data-k2f="' + k + '|' + f + '" rows="' + (rows || 3) + '" placeholder="' + esc(ph || '') + '">' + esc(v || '') + '</textarea>'; }

// ---------- 01 قبل وبعد
function k2BaPage() {
  var e = K2.ba = K2.ba || { src: '', ph: [], stats: [['', ''], ['', ''], ['', '']], nm: 'ini', blur: false, ok: false, title: '', sub: 'فرق في الصحة والطاقة، مش بس في الميزان' }, s = k2Src(e.src);
  return '<div class="kitgrid"><div class="ucard"><h3>🔁 قبل وبعد ذكي</h3><p class="small">صورتين جنب بعض بتاريخهم، ومعاهم أهم ٣ قياسات اتغيرت. يركز على القياسات والصحة أكتر من الكيلوهات.</p>'
    + '<label>العميل<select data-k2c="ba|src">' + k2Opts(e.src) + '</select></label>'
    + (s ? '<label class="small">اختر صورتين (الأولى «قبل» والثانية «بعد»)</label>' + k2Thumbs(s, e.ph, 'ba') : '')
    + '<label>العنوان (اختياري)</label>' + k2Inp('ba', 'title', e.title, s ? 'رحلة ' + k2First(s, e.nm === 'ini') + (k2Weeks(s) ? ' في ' + KitArt.ar(k2Weeks(s)) + ' أسبوع' : '') : 'رحلة …') + k2Inp('ba', 'sub', e.sub, 'سطر فرعي')
    + '<label class="small">أهم ٣ قياسات (تتملى من بيانات العميل ويمكنك تعديلها أو تركها فاضية)</label><div class="k2stats">' + e.stats.map(function (x, i) { return '<div>' + k2Inp('ba', 's' + i + 'v', x[0], '−9 سم', 14) + k2Inp('ba', 's' + i + 'l', x[1], 'محيط الوسط', 20) + '</div>'; }).join('') + '</div>'
    + (s ? '<p><button class="sec sm" data-a="k2Fill" data-v="ba">↻ املأ من القياسات</button></p>' : '')
    + '<label class="small">الاسم على البوست</label><p class="kitchips">' + [['full', 'الاسم الأول'], ['ini', 'الحروف فقط'], ['none', 'بدون اسم']].map(function (o) { return '<button class="sm ' + (e.nm === o[0] ? 'on' : 'sec') + '" data-a="k2Set" data-v="ba|nm|' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</p>'
    + '<label class="chk"><input type="checkbox" data-k2k="ba|blur"' + (e.blur ? ' checked' : '') + '> تمويه الصور (اختياري — الوجه ظاهر افتراضياً)</label>'
    + '<label class="chk"><input type="checkbox" data-k2k="ba|ok"' + (e.ok ? ' checked' : '') + '> ' + (s && !s.ext && s.photos.some(function (p) { return p.pub; }) ? 'العميل وافق على النشر من «زنها»، وأؤكد موافقته على هذا البوست' : 'معايا موافقة العميل على نشر صوره وقياساته') + '</label>'
    + '<p class="small">سطر ثابت على البوست: «منشور بموافقة العميل • النتائج بتختلف من شخص للتاني».</p></div>' + k2Prev('ba') + '</div>';
}
// ---------- 02 انتصارات بعيدة عن الميزان
function k2NsvSug(s) {                                              // اقتراحات من بيانات العميل ثم من المكتبة
  var out = [], d, x = (s && s.c && s.c.hx) || {};
  if (s && (d = k2First2(s.meas, 'waist')) && d[1] < d[0]) out.push(['📏', 'الوسط نزل ' + k2Num(d[0] - d[1]) + ' سم', 'فرق في المقاسات قبل الميزان']);
  if (s && (d = k2First2(s.meas, 'fat')) && d[1] < d[0]) out.push(['📉', 'نسبة الدهون قلّت', 'من ' + k2Num(d[0]) + '٪ لـ ' + k2Num(d[1]) + '٪']);
  if (s && (d = k2First2(s.meas, 'mus')) && d[1] > d[0]) out.push(['💪', 'كتلة عضلية أكتر', '+' + k2Num(d[1] - d[0]) + ' كجم عضل']);
  if ((x.checks || []).length >= 4) out.push(['📅', 'التزام بالمتابعة', KitArt.ar(x.checks.length) + ' قياس أسبوعي من غير ما يفوّت']);
  ((x.kit || []).filter(function (k) { return k.k === 'card'; }).slice(-3)).forEach(function (k) { out.push([k.icon || '🌟', k.title, 'إنجاز من «زنها»']); });
  return out.concat(K2_NSV);
}
function k2NsvPage() {
  var e = K2.nsv = K2.nsv || { src: '', pick: [0, 1, 2, 3], wins: null, quote: '', nm: 'ini', title: 'الميزان مش كل حاجة' }, s = k2Src(e.src), sug = k2NsvSug(s);
  if (!e.wins) e.wins = e.pick.map(function (i) { return sug[i].slice(); });
  return '<div class="kitgrid"><div class="ucard"><h3>🏅 انتصارات بعيد عن الميزان</h3><p class="small">٣ أو ٤ تغييرات حصلت في حياة العميل ملهاش علاقة بالوزن. مناسبة للعملاء اللي وزنهم ثابت لفترة، ومحتواها آمن لأنه بدون أرقام وزن.</p>'
    + '<label>العميل<select data-k2c="nsv|src">' + k2Opts(e.src) + '</select></label>'
    + '<label class="small">علّم اللي عايزه (حتى ٤)</label><div class="k2chk">' + sug.map(function (w, i) { var on = e.wins.some(function (x) { return x[1] === w[1]; }); return '<label class="chk"><input type="checkbox" data-k2w="' + i + '"' + (on ? ' checked' : '') + '> ' + w[0] + ' ' + esc(w[1]) + '</label>'; }).join('') + '</div>'
    + '<label class="small">عدّل النصوص</label>' + e.wins.map(function (w, i) { return '<div class="k2row">' + k2Inp('nsv', 'w' + i + 't', w[1], 'العنوان', 40) + k2Inp('nsv', 'w' + i + 'd', w[2], 'التفصيل', 60) + '</div>'; }).join('')
    + '<label>العنوان</label>' + k2Inp('nsv', 'title', e.title) + '<label>جملة قالها العميل (اختياري)</label>' + k2Inp('nsv', 'quote', e.quote, 'أول مرة أحس إني مرتاحة في جسمي', 120)
    + '<label class="small">الاسم</label><p class="kitchips">' + [['full', 'الاسم الأول'], ['ini', 'الحروف فقط'], ['none', 'بدون اسم']].map(function (o) { return '<button class="sm ' + (e.nm === o[0] ? 'on' : 'sec') + '" data-a="k2Set" data-v="nsv|nm|' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</p></div>' + k2Prev('nsv') + '</div>';
}
// ---------- 03 وصفة من النظام
function k2Food(n) { return D.foods.filter(function (f) { return f.n === n; })[0]; }
function k2Meals() { var own = (S.settings.meals && S.settings.meals.custom) || []; return D.bank.filter(function (m) { return m.on !== 0 && m.ing && m.ing.length; }).concat(Array.isArray(own) ? own.filter(function (m) { return m && m.ing; }) : []); }
function k2Qty(f, e) { if (!f) return KitArt.ar(e) + ' حصة'; if (f.upe) { var q = Math.round(e * f.upe * 2) / 2; return KitArt.ar(String(q)).replace('.', '٫') + ' ' + (q > 2 ? f.up || f.us : f.us); } if (f.gpe) return KitArt.ar(Math.round(e * f.gpe)) + ' جم'; return KitArt.ar(e) + ' حصة'; }
function k2Rcp(m) {
  var mac = [0, 0, 0], kcal = 0, ing = [], subs = [];
  (m.ing || []).forEach(function (i) { var f = k2Food(i.n), e = +i.e || 1; if (f && f.mac) { mac[0] += f.mac[1] * e; mac[1] += f.mac[0] * e; mac[2] += f.mac[2] * e; kcal += f.mac[3] * e; } ing.push(k2Qty(f, e) + ' ' + i.n);
    if (f && f.r && subs.length < 4) { var used = (m.ing || []).map(function (x) { return x.n; }).concat(subs.map(function (x) { return x[1]; })), alt = D.foods.filter(function (g) { return g.r === f.r && used.indexOf(g.n) < 0 && g.on !== 0; })[0]; if (alt) subs.push([i.n, alt.n]); } });
  return { name: m.n, kcal: kcal, mac: mac, ing: ing, subs: subs, note: m.note && !/الحصة بحسب/.test(m.note) ? m.note : '', min: 15, steps: ['جهّز المكونات بالكميات المكتوبة.', 'اطبخ البروتين على نار متوسطة بأقل زيت.', 'ضيف الخضار والتوابل وقلّب دقيقتين.', 'قدّمها دافية مع طبق سلطة.'] };
}
function k2RcpPage() {
  var e = K2.rcp = K2.rcp || { id: '', d: null, img: '' }, ms = k2Meals();
  return '<div class="kitgrid"><div class="ucard"><h3>🥗 وصفة من النظام</h3><p class="small">اختر أي وجبة من بنك الوجبات: المكونات والماكروز بتتملى لوحدها، وتقدر تعدّل الخطوات والبدائل قبل التصدير.</p>'
    + '<label>الوجبة<select data-k2c="rcp|id"><option value="">— اختر وجبة —</option>' + ms.map(function (m) { return '<option value="' + esc(m.id || m.n) + '"' + ((m.id || m.n) === e.id ? ' selected' : '') + '>' + esc(m.n) + '</option>'; }).join('') + '</select></label>'
    + (e.d ? '<label>الاسم</label>' + k2Inp('rcp', 'name', e.d.name) + '<label>سطر وصفي</label>' + k2Inp('rcp', 'note', e.d.note, 'غدا خفيف يشبع لحد العشا') + '<label>وقت التحضير (دقيقة)</label>' + k2Inp('rcp', 'min', e.d.min, '15', 3)
      + '<label>المكونات (سطر لكل مكوّن)</label>' + k2Txt('rcp', 'ing', e.d.ing.join('\n'), 4) + '<label>الخطوات (سطر لكل خطوة)</label>' + k2Txt('rcp', 'steps', e.d.steps.join('\n'), 4) + '<label>البدائل (سطر: الصنف = البديل)</label>' + k2Txt('rcp', 'subs', e.d.subs.map(function (x) { return x[0] + ' = ' + x[1]; }).join('\n'), 3)
      + '<label>صورة الطبق (اختياري)</label><input type="file" accept="image/*" data-k2img="rcp">' + (e.img ? ' <button class="sec sm" data-a="k2Set" data-v="rcp|img|">✕ إزالة الصورة</button>' : '') : '') + '</div>'
    + (e.d ? k2Prev('rcp') : '<div class="ucard"><p class="small">اختر وجبة لتظهر المعاينة.</p></div>') + '</div>';
}
// ---------- 05 كارت رأي
function k2Reviews() {
  var L = kitRevs().filter(function (r) { return r[1].rev.ok; }).map(function (r) { return { key: 'a:' + r[0].code + ':' + r[1].id, app: 1, text: r[1].rev.text, stars: r[1].rev.stars, who: r[1].rev.who, src: 'c:' + r[0].code, title: r[1].title }; });
  k2Ppl().forEach(function (p) { (p.reviews || []).forEach(function (v) { L.push({ key: 'x:' + p.id + ':' + v.id, app: 0, text: v.text, stars: v.stars, who: v.who || p.name, src: 'x:' + p.id, title: '' }); }); });
  return L;
}
function k2TstPage() {
  var L = k2Reviews(), e = K2.tst = K2.tst || { key: L[0] ? L[0].key : '', tags: '', city: '', photo: false };
  var r = L.filter(function (x) { return x.key === e.key; })[0], s = r && k2Src(r.src);
  return '<div class="kitgrid"><div class="ucard"><h3>💬 كارت آراء العملاء</h3><p class="small">رأي العميل بنفس كلامه من غير تعديل، بنجوم وتاجات. آراء «زنها» عليها علامة «رأي حقيقي من تطبيق زنها».</p>'
    + (L.length ? '<label>الرأي<select data-k2c="tst|key">' + L.map(function (x) { return '<option value="' + esc(x.key) + '"' + (x.key === e.key ? ' selected' : '') + '>' + '★'.repeat(x.stars) + ' ' + esc(x.who || '') + ' — ' + esc(String(x.text || '').slice(0, 40)) + (x.app ? ' 📲' : ' ✎') + '</option>'; }).join('') + '</select></label>'
      + (r ? '<blockquote class="k2q">«' + esc(r.text || '') + '»</blockquote>' : '') + '<label>تاجات (مفصولة بفاصلة: مدة المتابعة، الهدف…)</label>' + k2Inp('tst', 'tags', e.tags, 'متابعة ٤ شهور، خسارة وزن، أكل بيتي', 80) + '<label>المدينة (اختياري)</label>' + k2Inp('tst', 'city', e.city, 'القاهرة', 30)
      + (s && s.photos.length ? '<label class="chk"><input type="checkbox" data-k2k="tst|photo"' + (e.photo ? ' checked' : '') + '> صورة العميل على الكارت</label>' : '')
      : '<p class="small">لا آراء موافق على نشرها بعد. تصل من كروت الإنجاز على «زنها»، أو أضف رأياً من «عملاء من خارج النظام» (رأي وصلك على واتساب مثلاً).</p>') + '</div>' + (r ? k2Prev('tst') : '') + '</div>';
}
// ---------- 06 حصاد الشهر
function k2MonData() {
  var now = new Date(), y = now.getFullYear(), m = now.getMonth(), M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var t0 = new Date(y, m - 1, 1).getTime(), t1 = new Date(y, m, 1).getTime(), act = S.clients.filter(function (c) { return (c.updated || c.created || 0) >= t0; }).length;
  var bars = []; for (var i = 5; i >= 0; i--) { var a = new Date(y, m - i, 1).getTime(), b = new Date(y, m - i + 1, 1).getTime(); bars.push([M[(m - i + 12) % 12], S.clients.filter(function (c) { return c.created >= a && c.created < b; }).length]); }
  var rv = kitRevs(), avg = rv.length ? rv.reduce(function (s, r) { return s + r[1].rev.stars; }, 0) / rv.length : 0, wins = 0; S.clients.forEach(function (c) { ((c.hx && c.hx.kit) || []).forEach(function (k) { if (k.at >= t0) wins++; }); });
  return { month: M[(m + 11) % 12] + ' ' + KitArt.ar(m ? y : y - 1), nums: [[KitArt.ar(act), 'عميل تابع معانا الشهر ده', '👥', 1], [KitArt.ar(wins), 'إنجاز وشهادة', '🎯', 1], [avg ? KitArt.ar(avg.toFixed(1)) : '', 'متوسط تقييم العملاء', '⭐', avg ? 1 : 0], ['', 'التزام هدف المية', '💧', 0]], bars: bars };
}
function k2MonPage() {
  var e = K2.mon = K2.mon || k2MonData();
  return '<div class="kitgrid"><div class="ucard"><h3>📊 حصاد الشهر</h3><p class="small">بوست «حصاد الشهر» جاهز بأرقام مجمّعة فقط، من غير بيانات أي عميل بعينه. عدّل الأرقام أو أخفِ اللي مش عايزه.</p>'
    + '<label>الشهر</label>' + k2Inp('mon', 'month', e.month) + '<label>العنوان</label>' + k2Inp('mon', 'title', e.title || 'شكراً لكل اللي مشي معانا 💙')
    + e.nums.map(function (n, i) { return '<div class="k2row"><label class="chk"><input type="checkbox" data-k2k="mon|n' + i + '"' + (n[3] ? ' checked' : '') + '> ' + n[2] + '</label>' + k2Inp('mon', 'n' + i + 'v', n[0], 'الرقم', 10) + k2Inp('mon', 'n' + i + 'l', n[1], 'الوصف', 40) + '</div>'; }).join('')
    + '<label class="chk"><input type="checkbox" data-k2k="mon|bars"' + (e.hideBars ? '' : ' checked') + '> رسم العملاء الجداد آخر ٦ شهور</label><p><button class="sec sm" data-a="k2Set" data-v="mon|reset|">↻ احسب من جديد</button></p></div>' + k2Prev('mon') + '</div>';
}
// ---------- 08/09 ستوري
function k2StPage() {
  var e = K2.st = K2.st || { kind: 'poll', pi: 0, q: K2_POLL[0][0], opts: K2_POLL[0][1].slice(), tip: K2_POLL[0][2], kick: K2_POLL[0][3], mi: 0, myth: K2_MYTH[0][0], fact: K2_MYTH[0][1] };
  var lib = e.kind === 'poll' ? K2_POLL.map(function (p, i) { return '<button class="sm ' + (e.pi === i ? 'on' : 'sec') + '" data-a="k2Set" data-v="st|pi|' + i + '">' + esc(p[0]) + '</button>'; }) : K2_MYTH.map(function (p, i) { return '<button class="sm ' + (e.mi === i ? 'on' : 'sec') + '" data-a="k2Set" data-v="st|mi|' + i + '">' + esc(p[0]) + '</button>'; });
  return '<div class="kitgrid"><div class="ucard"><h3>📱 قوالب ستوري</h3><p class="kitchips"><button class="sm ' + (e.kind === 'poll' ? 'on' : 'sec') + '" data-a="k2Set" data-v="st|kind|poll">🗳 تصويت</button><button class="sm ' + (e.kind === 'myth' ? 'on' : 'sec') + '" data-a="k2Set" data-v="st|kind|myth">❌✅ خرافة ولا حقيقة</button></p>'
    + '<label class="small">من المكتبة</label><p class="kitchips">' + lib.join('') + '</p>'
    + (e.kind === 'poll' ? '<label>السؤال</label>' + k2Inp('st', 'q', e.q, '', 80) + e.opts.map(function (o, i) { return k2Inp('st', 'o' + i, o, 'اختيار ' + (i + 1), 30); }).join('') + '<label>نصيحتك</label>' + k2Txt('st', 'tip', e.tip, 2) + '<label>عنوان صغير</label>' + k2Inp('st', 'kick', e.kick) + '<p class="small">نزّلها ستوري وحط عليها أداة التصويت بتاعة إنستجرام.</p>'
      : '<label>الخرافة</label>' + k2Inp('st', 'myth', e.myth, '', 80) + '<label>الحقيقة ببساطة</label>' + k2Txt('st', 'fact', e.fact, 4)) + '</div>' + k2Prev('st', 1) + '</div>';
}
// ---------- عملاء من خارج النظام
function k2PpPage() {
  var L = k2Ppl(), e = K2.pp = K2.pp || { id: L[0] ? L[0].id : '' }, p = L.filter(function (q) { return q.id === e.id; })[0];
  return '<div class="kitgrid"><div class="ucard"><h3>👥 عملاء من خارج النظام</h3><p class="small">أضف عميلاً ليس على «زنها Pro» (عميل قديم أو من عيادة أخرى) بصوره وقياساته ورأيه، لتستخدمه في «قبل وبعد» و«الانتصارات» و«كارت رأي». الصور بالوجه عادي. تُحفظ مشفّرة على جهازك مع إعداداتك.</p>'
    + '<div class="k2pl">' + L.map(function (q) { return '<button class="sm ' + (q.id === e.id ? 'on' : 'sec') + '" data-a="k2Set" data-v="pp|id|' + q.id + '">' + esc(q.name || 'بدون اسم') + '</button>'; }).join('') + '<button class="sm" data-a="k2PpNew">+ عميل جديد</button></div>'
    + (p ? '<div class="row brrow"><div><label>الاسم</label><input data-k2p="name" maxlength="50" value="' + esc(p.name || '') + '"></div><div><label>النوع</label><select data-k2p="sex"><option value="">—</option><option' + (p.sex === 'ذكر' ? ' selected' : '') + '>ذكر</option><option' + (p.sex === 'أنثى' ? ' selected' : '') + '>أنثى</option></select></div></div>'
      + '<div class="row brrow"><div><label>الهدف</label><input data-k2p="goal" maxlength="40" value="' + esc(p.goal || '') + '" placeholder="خسارة دهون، صحة عامة…"></div><div><label>بداية المتابعة</label><input type="date" data-k2p="start" value="' + esc(p.start || '') + '"></div></div>'
      + '<h4>الصور</h4><div class="k2ph">' + (p.photos || []).map(function (ph) { return '<div class="k2t"><img src="' + ph.img + '" alt=""><input type="date" data-k2pd="' + ph.id + '" value="' + k2Day(ph.ts) + '"><button class="sec sm" data-a="k2PpDel" data-v="ph|' + ph.id + '">حذف</button></div>'; }).join('') + '</div><p><input type="file" accept="image/*" multiple data-k2pup="1"></p>'
      + '<h4>القياسات</h4><table class="k2tb"><tr><th>التاريخ</th><th>الوزن</th><th>الوسط</th><th>الدهون٪</th><th>العضل</th><th></th></tr>' + (p.meas || []).map(function (m, i) { return '<tr><td><input type="date" data-k2m="' + i + '|d" value="' + k2Day(m.ts) + '"></td>' + ['w', 'waist', 'fat', 'mus'].map(function (k) { return '<td><input inputmode="decimal" data-k2m="' + i + '|' + k + '" value="' + (m[k] == null ? '' : m[k]) + '"></td>'; }).join('') + '<td><button class="sec sm" data-a="k2PpDel" data-v="m|' + i + '">✕</button></td></tr>'; }).join('') + '</table><p><button class="sec sm" data-a="k2PpAdd" data-v="m">+ قياس</button></p>'
      + '<h4>آراؤه</h4>' + (p.reviews || []).map(function (v, i) { return '<div class="k2rv"><select data-k2r="' + i + '|stars">' + [5, 4, 3, 2, 1].map(function (n) { return '<option value="' + n + '"' + (+v.stars === n ? ' selected' : '') + '>' + '★'.repeat(n) + '</option>'; }).join('') + '</select><textarea data-k2r="' + i + '|text" rows="2" placeholder="نص الرأي كما كتبه العميل">' + esc(v.text || '') + '</textarea><input data-k2r="' + i + '|who" placeholder="الاسم الظاهر (مثل: م. ع.)" value="' + esc(v.who || '') + '"><button class="sec sm" data-a="k2PpDel" data-v="r|' + i + '">حذف</button></div>'; }).join('') + '<p><button class="sec sm" data-a="k2PpAdd" data-v="r">+ رأي</button></p>'
      + '<p class="small">بإضافة الصور والآراء هنا تؤكد أن معك موافقة العميل على نشرها.</p><p><button class="sec sm" data-a="k2PpDel" data-v="p|">🗑 حذف هذا العميل</button></p>' : '<p class="small">لا عملاء بعد. اضغط «+ عميل جديد».</p>') + '</div>'
    + '<div class="ucard"><h4>استخدمه في</h4><p class="kitchips"><button class="sm" data-a="k2Use" data-v="ba">🔁 قبل وبعد</button><button class="sm" data-a="k2Use" data-v="nsv">🏅 انتصارات</button><button class="sm" data-a="k2Use" data-v="tst">💬 كارت رأي</button></p></div></div>';
}

// ---------- الرسم
function k2Data(k, logo) {
  var b = kitBrand(), o = { dname: b.dname, clinic: b.clinic, link: b.link, logo: logo, c1: b.c1, c2: b.c2 }, e = K2[k], s;
  if (k === 'ba') { s = k2Src(e.src); var P = s ? s.photos : [], A0 = P.filter(function (p) { return p.id === e.ph[0]; })[0], B0 = P.filter(function (p) { return p.id === e.ph[1]; })[0], who = s && e.nm !== 'none' ? k2First(s, e.nm === 'ini') : '';
    return Object.assign(o, { imgs: [A0 && A0.img, B0 && B0.img], dates: [A0 && A0.ts, B0 && B0.ts], stats: e.stats, blur: e.blur, who: who, weeks: s ? k2Weeks(s) : 0, title: e.title || (who ? '' : 'رحلة نجاح من عيادتنا'), sub: e.sub }); }
  if (k === 'nsv') { s = k2Src(e.src); return Object.assign(o, { wins: e.wins, quote: e.quote, title: e.title, who: s && e.nm !== 'none' ? k2First(s, e.nm === 'ini') : '' }); }
  if (k === 'rcp') return Object.assign(o, e.d, { imgs: [e.img || ''] });
  if (k === 'tst') { var r = k2Reviews().filter(function (x) { return x.key === e.key; })[0] || {}; s = r.src && k2Src(r.src); var ph = e.photo && s && s.photos.length ? s.photos[s.photos.length - 1].img : '';
    return Object.assign(o, { text: r.text, stars: r.stars, who: r.who, city: e.city, tags: String(e.tags || '').split(/[,،]/).map(function (t) { return t.trim(); }).filter(Boolean), app: !!r.app, imgs: [ph], role: 'عميل في ' + (b.clinic || 'العيادة') }); }
  if (k === 'mon') return Object.assign(o, { month: e.month, title: e.title, nums: e.nums.filter(function (n) { return n[3] && n[0]; }), bars: e.hideBars ? [] : e.bars });
  if (k === 'st') return Object.assign(o, e.kind === 'poll' ? { q: e.q, opts: e.opts, tip: e.tip, kick: e.kick } : { myth: e.myth, fact: e.fact });
  return o;
}
function k2Canvas(k, logo, n) {
  var d = k2Data(k, logo);
  if (k === 'ba') return KitArt.beforeAfter(d); if (k === 'nsv') return KitArt.nsv(d); if (k === 'rcp') return n ? KitArt.recipeSlide(d, n) : KitArt.recipe(d);
  if (k === 'tst') return KitArt.testimonial(d); if (k === 'mon') return KitArt.monthly(d); if (k === 'st') return K2.st.kind === 'poll' ? KitArt.storyPoll(d) : KitArt.storyMyth(d);
  return Promise.reject(new Error('قالب غير معروف'));
}
function k2Hydrate() {
  var im = document.querySelector('main img[data-k2prev]'); if (!im) return; var k = im.getAttribute('data-k2prev'), rv = ++K2.rv;
  chLogo().then(function (logo) { if (rv !== K2.rv) return; return k2Canvas(k, logo).then(function (cv) { if (rv === K2.rv && im.isConnected) im.src = cv.toDataURL('image/jpeg', 0.86); }); }).catch(function (er) { console.warn('k2', er); });
}
var k2T = 0; function k2Later() { clearTimeout(k2T); k2T = setTimeout(k2Hydrate, 350); }
var K2_FILE = { ba: 'BeforeAfter', nsv: 'NonScaleWins', rcp: 'Recipe', tst: 'Testimonial', mon: 'MonthlyStats', st: 'Story' };
function k2Shrink(file, cb) {                                       // صورة من الجهاز ← JPEG حتى 1000 بكسل (تُخزَّن مع الإعدادات المشفّرة)
  if (!file || !/^image\//.test(file.type)) return; if (file.size > 12 * 1024 * 1024) return toast('الصورة أكبر من 12 ميغابايت');
  var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () { var k = Math.min(1, 1000 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); cb(cv.toDataURL('image/jpeg', 0.84), file.lastModified || Date.now()); }; im.src = fr.result; }; fr.readAsDataURL(file);
}
function k2Pick(k, key) {                                           // اختيار العميل: الصور والقياسات والجملة تتملى تلقائياً
  var o = K2[k], s = k2Src(key); o.src = key; if (!s) return;
  if (k === 'ba') { var P = s.photos; o.ph = P.length > 1 ? [P[0].id, P[P.length - 1].id] : []; o.stats = k2Stats(s); o.title = ''; o.ok = !!s.ext; }
  if (k === 'nsv') { o.wins = null; o.pick = [0, 1, 2, 3]; var rv = (s.reviews || [])[0]; o.quote = rv ? rv.text : ''; }
}
function k2Ok(k) {
  var e = K2[k]; if (k === 'ba') { if (!e.ph[0] || !e.ph[1]) return 'اختر صورتين: قبل وبعد'; if (!e.ok) return 'أكّد موافقة العميل على النشر أولاً'; }
  if (k === 'nsv' && !e.wins.length) return 'علّم انتصاراً واحداً على الأقل'; if (k === 'rcp' && !e.d) return 'اختر وجبة'; return '';
}
Object.assign(A, {
  k2Out: function (v) {
    var a = v.split('|'), k = a[0], why = k2Ok(k); if (why) return toast(why);
    chLogo().then(function (logo) {
      if (a[1] === 'car') return [1, 2, 3].reduce(function (p, n) { return p.then(function () { return k2Canvas(k, logo, n).then(function (cv) { return KitArt.save(cv, 'jpg', kitFile('Recipe-' + n)); }); }); }, Promise.resolve()).then(function () { toast('⬇ نُزّلت شرائح الكاروسيل الثلاث'); });
      return k2Canvas(k, logo).then(function (cv) { return KitArt.save(cv, a[1], kitFile(K2_FILE[k] || 'Post')); }).then(function (r) { if (r === 'jpg') toast('⬇ نُزّلت الصورة'); });
    }).catch(function (er) { toast('⚠ ' + er.message); });
  },
  k2Ph: function (v) { var a = v.split('|'), e = K2[a[0]], i = e.ph.indexOf(a[1]); if (i >= 0) e.ph.splice(i, 1); else { e.ph.push(a[1]); if (e.ph.length > 2) e.ph.shift(); } main(); },
  k2Set: function (v) { var a = v.split('|'), e = K2[a[0]];
    if (a[0] === 'mon' && a[1] === 'reset') { K2.mon = null; return main(); }
    if (a[0] === 'st' && a[1] === 'pi') { var p = K2_POLL[+a[2]]; Object.assign(e, { pi: +a[2], q: p[0], opts: p[1].slice(), tip: p[2], kick: p[3] }); return main(); }
    if (a[0] === 'st' && a[1] === 'mi') { var m = K2_MYTH[+a[2]]; Object.assign(e, { mi: +a[2], myth: m[0], fact: m[1] }); return main(); }
    e[a[1]] = a[2]; main(); },
  k2Fill: function (v) { var e = K2[v], s = k2Src(e.src); if (s) e.stats = k2Stats(s); main(); },
  k2Use: function (v) { var p = K2.pp && K2.pp.id; if (!p) return toast('اختر عميلاً أولاً'); KIT.tab = v; K2[v] = null; main(); if (v === 'tst') { var r = k2Reviews().filter(function (x) { return x.src === 'x:' + p; })[0]; if (r) K2.tst.key = r.key; } else k2Pick(v, 'x:' + p); main(); },
  k2PpNew: function () { var p = { id: k2Id(), name: '', sex: '', goal: '', start: '', photos: [], meas: [], reviews: [] }; k2Ppl().push(p); K2.pp = { id: p.id }; k2Save(); main(); },
  k2PpAdd: function (v) { var p = k2Ppl().filter(function (q) { return q.id === K2.pp.id; })[0]; if (!p) return; if (v === 'm') (p.meas = p.meas || []).push({ ts: Date.now() }); else (p.reviews = p.reviews || []).push({ id: k2Id(), stars: 5, text: '', who: KitArt.initials(p.name || ''), ok: true, at: Date.now() }); k2Save(); main(); },
  k2PpDel: function (v) { var a = v.split('|'), L = k2Ppl(), p = L.filter(function (q) { return q.id === K2.pp.id; })[0]; if (!p) return;
    if (a[0] === 'p') { if (!confirm('حذف «' + (p.name || 'العميل') + '» وصوره وآرائه؟')) return; S.settings.kitPeople = L.filter(function (q) { return q !== p; }); K2.pp = null; }
    else if (a[0] === 'ph') p.photos = p.photos.filter(function (x) { return x.id !== a[1]; }); else if (a[0] === 'm') p.meas.splice(+a[1], 1); else if (a[0] === 'r') p.reviews.splice(+a[1], 1);
    k2Save(); main(); }
});
(function (f) { kitHydrate = function () { f.apply(this, arguments); k2Hydrate(); }; })(kitHydrate);
document.addEventListener('input', function (e) {
  var t = e.target, ds = t && t.dataset; if (!ds || S.view !== 'kit') return;
  if (ds.k2f) { var a = ds.k2f.split('|'), o = K2[a[0]], f = a[1], m;
    if (a[0] === 'ba' && (m = /^s(\d)([vl])$/.exec(f))) o.stats[+m[1]][m[2] === 'v' ? 0 : 1] = t.value;
    else if (a[0] === 'nsv' && (m = /^w(\d)([td])$/.exec(f))) o.wins[+m[1]][m[2] === 't' ? 1 : 2] = t.value;
    else if (a[0] === 'mon' && (m = /^n(\d)([vl])$/.exec(f))) o.nums[+m[1]][m[2] === 'v' ? 0 : 1] = t.value;
    else if (a[0] === 'st' && (m = /^o(\d)$/.exec(f))) o.opts[+m[1]] = t.value;
    else if (a[0] === 'rcp') { var L = t.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); o.d[f] = f === 'ing' || f === 'steps' ? L : f === 'subs' ? L.map(function (x) { var p = x.split(/\s*[=⇄]\s*/); return [p[0] || '', p[1] || '']; }) : f === 'min' ? +t.value || 0 : t.value; }
    else o[f] = t.value;
    k2Later(); return; }
  var p = K2.pp && k2Ppl().filter(function (q) { return q.id === K2.pp.id; })[0]; if (!p) return;
  if (ds.k2p) { p[ds.k2p] = t.value; k2Save(); return; }
  if (ds.k2m) { var b = ds.k2m.split('|'), r = p.meas[+b[0]]; if (b[1] === 'd') r.ts = k2Ts(t.value); else r[b[1]] = t.value === '' ? null : +String(t.value).replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace('٫', '.') || null; k2Save(); return; }
  if (ds.k2r) { var c = ds.k2r.split('|'), v = p.reviews[+c[0]]; v[c[1]] = c[1] === 'stars' ? +t.value : t.value; k2Save(); return; }
  if (ds.k2pd) { var ph = p.photos.filter(function (x) { return x.id === ds.k2pd; })[0]; if (ph) { ph.ts = k2Ts(t.value); k2Save(); } }
});
document.addEventListener('change', function (e) {
  var t = e.target, ds = t && t.dataset; if (!ds || S.view !== 'kit') return;
  if (ds.k2c) { var a = ds.k2c.split('|'), o = K2[a[0]]; o[a[1]] = t.value;
    if (a[0] === 'ba' || a[0] === 'nsv') k2Pick(a[0], t.value);
    if (a[0] === 'rcp') { var m = k2Meals().filter(function (x) { return (x.id || x.n) === t.value; })[0]; o.d = m ? k2Rcp(m) : null; }
    main(); return; }
  if (ds.k2k) { var b = ds.k2k.split('|'), o2 = K2[b[0]], m2; if (b[0] === 'mon' && (m2 = /^n(\d)$/.exec(b[1]))) o2.nums[+m2[1]][3] = t.checked ? 1 : 0; else if (b[0] === 'mon' && b[1] === 'bars') o2.hideBars = !t.checked; else o2[b[1]] = t.checked; k2Later(); return; }
  if (ds.k2w != null) { var e2 = K2.nsv, sug = k2NsvSug(k2Src(e2.src)), w = sug[+ds.k2w]; if (t.checked) { if (e2.wins.length >= 4) { t.checked = false; return toast('حتى ٤ انتصارات'); } e2.wins.push(w.slice()); } else e2.wins = e2.wins.filter(function (x) { return x[1] !== w[1]; }); main(); return; }
  if (ds.k2img && t.files && t.files[0]) { k2Shrink(t.files[0], function (u) { K2.rcp.img = u; main(); }); return; }
  if (ds.k2up && t.files && t.files[0]) { var c = kitClient(ds.k2up.slice(2)); if (!c) return; k2Shrink(t.files[0], function (u, ts) { c.kitPhotos = (c.kitPhotos || []).concat([{ id: k2Id(), ts: ts, img: u }]).slice(-12); persist(c); main(); }); return; }
  if (ds.k2pup && t.files) { var p = k2Ppl().filter(function (q) { return q.id === K2.pp.id; })[0]; if (!p) return; [].slice.call(t.files, 0, 12).forEach(function (f) { k2Shrink(f, function (u, ts) { p.photos = (p.photos || []).concat([{ id: k2Id(), ts: ts, img: u }]).sort(function (x, y) { return x.ts - y.ts; }).slice(-12); k2Save(); main(); }); }); }
});
if (window.DPApp) DPApp.k2Shot = function (k, n) { return chLogo().then(function (l) { return k2Canvas(k, l, n); }).then(function (c) { return c.toDataURL('image/jpeg', 0.86); }); };      // للاختبار ومراجعة التصميم
