// ================= 2.61 Nutrition Coffee — Nutrition AI (اختياري) + الملاحظات والتفريغ بالموافقة
// المساعد لا يلزم لتشغيل الغرفة. كل أداة تستدعي محطة «زنها» الموقّعة (/v1/ai/food بأوضاع nc*) ⇐ نفس مصفوفة النماذج اللي مفاتيحها موجودة فعلاً (Gemini ثم Groq …).
// المحطة تتحقق إن الاقتباس موجود حرفياً في نص الصفحة، وتحذف أي مرجع أو سنة غير موجودة في النص. لو المحطة مش مربوطة: حالة واضحة بدل زرار وهمي.
// التفريغ الصوتي: Web Speech API في متصفح من وافق فقط وهو فاتح المايك (في Chrome بيمر بخدمة Google للتعرف على الكلام — مكتوب للمستخدم قبل الموافقة).
var NCAI_TOOLS = [
  ['ask', 'q', 'اسأل الصفحة', 'إجابة مربوطة بالجملة اللي حددتها ورقم الصفحة'],
  ['explain', 'scale', 'اشرح علمياً', 'مبتدئ أو متوسط أو متقدم، من غير مراجع مخترعة'],
  ['questions', 'chat', 'أسئلة نقاش', 'استرجاع وتطبيق ونقد للجلسة'],
  ['debate', 'layers', 'مناظرة علمية', 'حجج مع وضد بقوة الدليل، من غير ما يحكم'],
  ['board', 'board', 'ارسم على السبورة', 'مخطط قابل للتعديل من طلبك'],
  ['v2v', 'wave', 'من الكلام للرسم', 'آخر كلام اتقال (بالموافقة) ⇐ مخطط']
];
function ncAiReady() { return typeof hxFetch === 'function' && typeof hxRelay === 'function' && hxUrlOk(hxRelay()) && typeof HX !== 'undefined' && HX.st && HX.st.ident ? '' : 'relay'; }
function ncAiCtx() {                                                   // سياق المساعد: الجملة المحددة، وإلا الصفحة المفتوحة
  var r = NR, c = r.aiCtx, b = typeof ncBookCtx === 'function' ? ncBookCtx() : null;
  if (c && NB && NB.txt[c.p] != null) return { p: c.p, q: c.q, text: NB.txt[c.p], book: r.room.book || '' };
  if (b) { var p = b.pages[0]; return { p: p, q: '', text: b.text.join('\n').slice(0, 6000), book: b.book || '' }; }
  return { p: 0, q: '', text: '', book: r.room.book || '' };
}
function ncAiUi(b, f) {
  var r = NR, st = r.ai || (r.ai = { tool: 'ask', level: 'int', res: null, busy: 0, err: '' }), why = ncAiReady(), cx = ncAiCtx();
  var h = '<div class="nai">';
  if (why && NCX.guest) h += '<div class="nconsent"><b>' + nci('spark') + ' المساعد الذكي لأخصائيي «زنها Pro»</b><p style="margin:6px 0 0;font-size:13px;line-height:1.7">انت داخل كضيف. ردود المساعد اللي بيطلبها الأخصائيين بتظهر في المحادثة للكل.</p></div>';
  else if (why) h += '<div class="nconsent"><b>' + nci('spark') + ' المساعد محتاج ربط «محطة زنها»</b><p style="margin:6px 0 0;font-size:13px;line-height:1.7">Nutrition AI بيشتغل عن طريق المحطة الموقّعة بحسابك (نفس اللي بتشغّل مساعد الوجبات). اربطها من <b>الإعدادات ← زنها</b> وارجع هنا. الغرفة والكتاب والسبورة شغالين عادي من غيره.</p></div>';
  h += '<div class="naictx">' + (cx.q ? '<b>الجملة المحددة • ص ' + ncAr(cx.p) + '</b><div style="margin-top:4px">«' + ncEsc(cx.q.slice(0, 220)) + '»</div><button type="button" class="nb ghost sm" data-nc="aiCtxClear" style="margin-top:6px">استعمل الصفحة كلها</button>'
    : cx.text ? '<b>السياق: صفحة ' + ncAr(cx.p) + (r.room.book ? ' من «' + ncEsc(r.room.book) + '»' : '') + '</b><div style="opacity:.75;margin-top:2px">حدد جملة في الكتاب واختار «اسأل المساعد» عشان الإجابة تبقى عليها بالظبط.</div>' : '<b>مفيش صفحة مفتوحة</b><div style="opacity:.75;margin-top:2px">افتح الكتاب، أو استعمل «ارسم على السبورة» و«من الكلام للرسم» من غير كتاب.</div>') + '</div>';
  h += '<div class="naitools" role="radiogroup" aria-label="أدوات المساعد">' + NCAI_TOOLS.map(function (t) { return '<button type="button" role="radio" aria-checked="' + (st.tool === t[0]) + '" class="naitool' + (st.tool === t[0] ? ' on' : '') + '" data-nc="aiTool" data-v="' + t[0] + '">' + nci(t[1]) + '<b>' + t[2] + '</b><small>' + t[3] + '</small></button>'; }).join('') + '</div>';
  var inp = { ask: '<textarea class="nin" id="ncaiq" rows="2" maxlength="300" placeholder="سؤالك عن الجملة أو الصفحة…"></textarea>', explain: '<div class="nseg" role="radiogroup">' + [['beg', 'مبتدئ'], ['int', 'متوسط'], ['adv', 'متقدم']].map(function (l) { return '<button type="button" class="nchip' + (st.level === l[0] ? ' on' : '') + '" data-nc="aiLvl" data-v="' + l[0] + '">' + l[1] + '</button>'; }).join('') + '</div>',
    debate: '<input class="nin" id="ncaiq" maxlength="300" placeholder="الادعاء اللي هنتناظر عليه (أو سيبه فاضي للجملة المحددة)">', board: '<input class="nin" id="ncaiq" maxlength="300" placeholder="مثلاً: ارسم لي مسار تنظيم سكر الدم">', questions: '', v2v: '<p style="font-size:13px;color:var(--nc-mut);margin:0">بياخد آخر ٣ دقايق من التفريغ (للي وافقوا بس) ويحوّلها لمخطط على السبورة.</p>' }[st.tool];
  h += inp + '<button type="button" class="nb ai" data-nc="aiRun"' + (why || st.busy ? ' disabled' : '') + '>' + (st.busy ? '<span class="nthink"><i><b></b><b></b><b></b></i> بيفكر…</span>' : nci('spark') + ' ' + NCAI_TOOLS.filter(function (t) { return t[0] === st.tool; })[0][2]) + '</button>';
  if (st.err) h += '<div class="nempty" role="alert" style="border-color:var(--nc-live)"><div><h3 style="color:var(--nc-live)">ماقدرناش نكمّل</h3><p>' + ncEsc(st.err) + '</p><button type="button" class="nb ghost sm" data-nc="aiRun">حاول تاني</button></div></div>';
  if (st.res) h += '<div class="nairesult">' + ncAiRender(st.res) + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px"><button type="button" class="nb soft sm" data-nc="aiPost">' + nci('chat') + ' انشر في المحادثة</button><button type="button" class="nb ghost sm" data-nc="aiSave">' + nci('sheet') + ' احفظ في الخلاصة</button>'
    + (st.res._k === 'board' && st.res.nodes && st.res.nodes.length ? '<button type="button" class="nb ghost sm" data-nc="aiBoard">' + nci('board') + ' ضيف تاني على السبورة</button>' : '') + (st.res._k === 'questions' ? '<button type="button" class="nb ghost sm" data-nc="aiStick">' + nci('sticky') + ' أوراق لاصقة</button>' : '') + '</div></div>';
  h += '<p style="font-size:11px;color:var(--nc-mut);line-height:1.6;margin:0">ناتج آلي من نص الصفحة عبر محطة زنها (نماذج خارجية). «معرفة عامة» = محتاجة تحقق قبل الاعتماد عليها. مش بيشخّص ولا بيوصف علاج.</p></div>';
  b.innerHTML = h; f.innerHTML = '';
  var q = b.querySelector('#ncaiq'); if (q) { q.value = st.input || ''; q.addEventListener('input', function () { st.input = q.value; }); q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); NCA.aiRun(); } }); }
}
function ncAiRender(a) {
  var k = a._k, src = function (extra) { return '<div class="src">' + (a.p ? '<span>صفحة ' + ncAr(a.p) + '</span>' : '') + (a._book ? '<span>«' + ncEsc(a._book) + '»</span>' : '') + (a.prov ? '<span>Nutrition AI</span>' : '') + (extra || '') + '</div>'; }, conf = function (c) { return '<span class="nbadge ' + c + '">' + { hi: 'دليل قوي', md: 'دليل متوسط', lo: 'دليل ضعيف' }[c] + '</span>'; }, li = function (L) { return L && L.length ? '<ul>' + L.map(function (x) { return '<li>' + ncEsc(x) + '</li>'; }).join('') + '</ul>' : ''; };
  if (k === 'ask') return '<h4>' + nci('q') + ' ' + ncEsc(a._ask || 'الإجابة') + '</h4><p>' + ncEsc(a.answer) + '</p>' + (a.quote ? '<button type="button" class="nquote" data-nc="aiGo" data-v="' + a.p + '" style="margin-top:8px">«' + ncEsc(a.quote) + '»<small>الدليل من النص • ص ' + ncAr(a.p) + '</small></button>' : '<p style="color:var(--nc-live);font-size:13px">⚠ النص المفتوح مافيهوش إجابة صريحة على السؤال ده.</p>') + (a.beyond ? '<p style="font-size:13px"><span class="nbadge md">معرفة عامة — تحتاج تحقق</span> ' + ncEsc(a.beyond) + '</p>' : '') + src(conf(a.conf));
  if (k === 'explain') return '<h4>' + nci('scale') + ' شرح ' + { beg: 'مبسّط', int: 'متوسط', adv: 'متقدم' }[a.level] + '</h4><p>' + ncEsc(a.explain) + '</p>' + li(a.points) + (a.terms && a.terms.length ? '<p style="margin-top:8px">' + a.terms.map(function (t) { return '<b>' + ncEsc(t.t) + ':</b> ' + ncEsc(t.d); }).join('<br>') + '</p>' : '') + (a.example ? '<p><b>مثال:</b> ' + ncEsc(a.example) + '</p>' : '') + (a.limits ? '<p style="font-size:13px;color:var(--nc-mut)"><b>حدود:</b> ' + ncEsc(a.limits) + '</p>' : '') + src();
  if (k === 'questions') return '<h4>' + nci('chat') + ' أسئلة للنقاش</h4><ol style="padding-inline-start:20px">' + a.qs.map(function (q) { return '<li style="margin:6px 0"><b>' + ncEsc(q.q) + '</b> <span class="nbadge ' + { recall: 'hi', apply: 'md', critique: 'lo' }[q.type] + '">' + { recall: 'استرجاع', apply: 'تطبيق', critique: 'نقد' }[q.type] + '</span>' + (q.why ? '<br><small style="color:var(--nc-mut)">' + ncEsc(q.why) + '</small>' : '') + '</li>'; }).join('') + '</ol>' + src();
  if (k === 'debate') { var side = function (L, t, c) { return '<div style="flex:1;min-width:200px"><b style="color:' + c + '">' + t + '</b>' + L.map(function (x) { return '<p style="margin:6px 0;font-size:14px">' + ncEsc(x.p) + '<br>' + conf(x.str) + ' <small style="color:var(--nc-mut)">' + (x.basis === 'text' ? 'من النص' : 'معرفة عامة') + '</small></p>'; }).join('') + '</div>'; };
    return '<h4>' + nci('layers') + ' مناظرة: ' + ncEsc(a.claim) + '</h4><div style="display:flex;gap:16px;flex-wrap:wrap">' + side(a.pro, 'مع', '#2F9E6E') + side(a.con, 'ضد', '#E0533D') + '</div>' + (a.settle ? '<p><b>اللي يحسمها:</b> ' + ncEsc(a.settle) + '</p>' : '') + (a.note ? '<p style="font-size:13px;color:var(--nc-mut)">' + ncEsc(a.note) + '</p>' : '') + src('<span>المساعد محايد ومابيحكمش</span>'); }
  if (k === 'board') return '<h4>' + nci('board') + ' ' + ncEsc(a.title || 'مخطط') + '</h4><p>اتضاف على السبورة: ' + ncAr(a.nodes.length) + ' عناصر و' + ncAr(a.edges.length) + ' روابط — كلها قابلة للتعديل والتحريك.</p>' + (a.note ? '<p style="font-size:13px"><span class="nbadge md">تنبيه</span> ' + ncEsc(a.note) + '</p>' : '') + src();
  if (k === 'notes') return '<h4>' + nci('notes') + ' ملاحظات الجلسة</h4>' + (a.summary.length ? '<b>الملخص</b>' + li(a.summary) : '') + (a.decisions.length ? '<b>اتفقنا على</b>' + li(a.decisions) : '') + (a.questions.length ? '<b>أسئلة مفتوحة</b>' + li(a.questions) : '') + (a.todo.length ? '<b>مهام</b>' + li(a.todo) : '') + src('<span>من تفريغ اللي وافقوا بس</span>');
  return '';
}
function ncAiText(a) {                                                 // نسخة نصية للمحادثة
  var k = a._k; if (k === 'ask') return (a._ask ? '❓ ' + a._ask + '\n' : '') + a.answer + (a.quote ? '\n📖 «' + a.quote + '» (ص ' + a.p + ')' : '\n(مش موجود صراحة في النص)') + (a.beyond ? '\nمعرفة عامة تحتاج تحقق: ' + a.beyond : '');
  if (k === 'explain') return a.explain + (a.points.length ? '\n• ' + a.points.join('\n• ') : ''); if (k === 'questions') return a.qs.map(function (q, i) { return (i + 1) + ') ' + q.q; }).join('\n');
  if (k === 'debate') return 'مناظرة: ' + a.claim + '\nمع: ' + a.pro.map(function (x) { return x.p; }).join(' | ') + '\nضد: ' + a.con.map(function (x) { return x.p; }).join(' | ');
  if (k === 'board') return 'رسمت على السبورة: ' + (a.title || 'مخطط') + ' (' + a.nodes.length + ' عناصر)'; if (k === 'notes') return '• ' + a.summary.concat(a.todo.map(function (t) { return '📌 ' + t; })).join('\n• '); return '';
}
function ncAiTr(mins) { var since = Date.now() - (mins || 3) * 60000; return NR.notes.filter(function (n) { return n.k === 'tr' && n.ts >= since; }).map(function (n) { return n.name + ': ' + n.txt; }).join('\n'); }
function ncAiRun() {
  var r = NR, st = r.ai, why = ncAiReady(); if (why || st.busy) return; var cx = ncAiCtx(), q = (st.input || '').trim(), body = { book: cx.book, p: cx.p, text: cx.text, q: cx.q }, mode;
  if (st.tool === 'ask') { if (q.length < 2) { st.err = 'اكتب سؤالك الأول'; return ncSideUi(); } mode = 'ncask'; body.question = q; }
  else if (st.tool === 'explain') { mode = 'ncexp'; body.level = st.level; } else if (st.tool === 'questions') mode = 'ncq';
  else if (st.tool === 'debate') { mode = 'ncdeb'; body.claim = q || cx.q; if (!body.claim) { st.err = 'اكتب الادعاء، أو حدد جملة من الكتاب'; return ncSideUi(); } }
  else if (st.tool === 'board') { if (q.length < 2) { st.err = 'اكتب المطلوب رسمه'; return ncSideUi(); } mode = 'ncboard'; body.ask = q; }
  else if (st.tool === 'v2v') { var tr = ncAiTr(3); if (tr.length < 20) { st.err = 'مفيش كلام متفرّغ في آخر ٣ دقايق. «من الكلام للرسم» محتاج موافقة على التفريغ من تبويب «الملاحظات» والمايك مفتوح.'; return ncSideUi(); } mode = 'ncboard'; body.ask = 'حوّل الكلام المنطوق ده لمخطط'; body.tr = tr; }
  if ((mode === 'ncask' || mode === 'ncexp' || mode === 'ncq' || mode === 'ncdeb') && !cx.text) { st.err = 'افتح صفحة من الكتاب الأول (المساعد بيرد من نصها)'; return ncSideUi(); }
  body.mode = mode; st.busy = 1; st.err = ''; ncSideUi();
  hxFetch('POST', '/v1/ai/food', body, true).then(function (j) {
    if (NR !== r) return; st.busy = 0; if (j.ok === false) { st.err = j.reason || 'المساعد ماقدرش يرد على الطلب ده'; return ncSideUi(); }
    j._k = st.tool === 'v2v' ? 'board' : st.tool; j._book = cx.book; if (st.tool === 'ask') j._ask = q; st.res = j; st.input = '';
    if (st.auto) { st.auto = 0; ncSend({ t: 'aimsg', text: ncAiText(j), kind: j._k, ref: r.ref ? { p: r.ref.p, q: r.ref.q } : j.quote ? { p: j.p, q: j.quote.slice(0, 200) } : null }); r.ref = null; }
    if (j._k === 'board') { if (r.mode !== 'board') NCA.mode('board'); setTimeout(function () { var n = typeof ncBoardDiagram === 'function' ? ncBoardDiagram(j, j.title) : 0; if (!n) ncToast('المخطط رجع فاضي', 'err'); }, 120); }
    ncSideUi();
  }, function (e) { if (NR !== r) return; st.busy = 0; st.err = e.message; if (st.auto) { st.auto = 0; ncToast(e.message, 'err'); } ncSideUi(); });
}
function ncAiAsk(q) {                                                  // 2.68 المساعد جوه الشات: السؤال يروح للمساعد والرد يتنشر للكل ككارت بنفسجي
  var r = NR, why = ncAiReady(); if (why) { ncToast(NCX.guest ? 'Nutrition AI متاح لأخصائيي «زنها Pro»' : 'المساعد محتاج ربط «محطة زنها» — التفاصيل في تبويب المساعد', 'err'); return NCA.side('ai'); }
  var st = r.ai || (r.ai = { tool: 'ask', level: 'int', res: null, busy: 0, err: '' }); if (st.busy) return ncToast('المساعد لسه بيرد على السؤال اللي قبله', '');
  if (r.ref) r.aiCtx = { p: r.ref.p, q: r.ref.q }; st.tool = 'ask'; st.input = q; st.err = ''; st.auto = 1; ncAiRun();
  if (!st.busy) { st.auto = 0; if (st.err) { ncToast(st.err, 'err'); st.err = ''; } }
}
function ncAiDone() { /* ناتج المساعد وصل للمحادثة */ }
// ---------- تبويب الملاحظات: الموافقة + التفريغ + ملاحظات يدوية + «لخّص»
function ncSrOk() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function ncNotesUi(b, f) {
  var r = NR, mine = r.consent.indexOf(r.me.id) >= 0, P = Object.keys(r.peers).map(function (k) { return r.peers[k]; }), tr = r.notes.filter(function (n) { return n.k === 'tr'; }).slice(-40), own = r.notes.filter(function (n) { return n.k !== 'tr'; }).slice().reverse();
  var h = '<div class="nconsent"><b>' + nci('wave') + ' الملاحظات الذكية بالموافقة</b><p style="font-size:13px;margin:6px 0;line-height:1.7">كل واحد بيوافق على تفريغ صوته بنفسه. اللي ماوافقش مابيتفرّغش كلامه أبداً. التفريغ بيحصل في متصفحك ' + (ncSrOk() ? '(في Chrome بيمر بخدمة Google للتعرف على الكلام)' : '— <b>المتصفح ده مش بيدعم التعرف على الكلام؛ جرّب Chrome أو Edge</b>') + '، والنص بيتحفظ في الغرفة بس.</p>'
    + '<div class="who">' + P.map(function (p) { return '<span class="' + (r.consent.indexOf(p.id) >= 0 ? 'ok' : '') + '"><i></i>' + ncEsc(p.name) + '</span>'; }).join('') + '</div><button type="button" class="nb ' + (mine ? 'ghost' : 'ai') + ' sm" data-nc="consent">' + (mine ? 'اسحب موافقتي ووقّف تفريغي' : 'أوافق على تفريغ صوتي') + '</button>'
    + (mine && !r.micOn ? '<small style="display:block;margin-top:6px;color:var(--nc-mut)">التفريغ بيبدأ لما تفتح المايك.</small>' : '') + (mine && r.micOn && r.srOn ? '<small style="display:block;margin-top:6px;color:var(--nc-ok)">● بيتفرّغ دلوقتي</small>' : '') + '</div>';
  if (tr.length) h += '<div><b style="font-size:13px">التفريغ (آخر ' + ncAr(tr.length) + ' سطر)</b>' + tr.map(function (n) { return '<div class="ntr"><b style="color:' + ncEsc(n.color) + '">' + ncEsc(n.name) + '</b> ' + ncEsc(n.txt) + '</div>'; }).join('') + '</div>';
  if (r.room.perms.ai) h += '<button type="button" class="nb ai sm" data-nc="aiNotes"' + (ncAiReady() ? ' disabled title="محتاج ربط محطة زنها"' : '') + '>' + nci('spark') + ' لخّص الجلسة (ملخص وقرارات ومهام)</button>';
  h += '<div style="display:flex;flex-direction:column;gap:6px">' + (own.length ? own.map(function (n) { return '<div class="nquote" style="--qc:' + ncEsc(n.color) + '">' + (n.k === 'ai' ? '<b>✦ ملخص المساعد</b>' + (n.ai ? ncAiRender(n.ai) : '') : (n.k === 'q' ? '❓ ' : n.k === 'todo' ? '📌 ' : '') + ncEsc(n.txt)) + '<small>' + ncEsc(n.name) + (n.p ? ' • ص ' + ncAr(n.p) : '') + ' • ' + new Date(n.ts).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }) + (n.by === r.me.id || r.me.host ? ' • <a href="#" data-nc="noteDel" data-v="' + n.id + '">امسح</a>' : '') + '</small></div>'; }).join('') : '<p style="color:var(--nc-mut);font-size:13px">اكتب ملاحظة أو سؤال أو مهمة للجلسة — كلها بتظهر في «الخلاصة» للكل.</p>') + '</div>';
  b.innerHTML = h;
  f.innerHTML = '<form class="ncompose" id="ncnf"><select class="nin" id="ncnk" aria-label="النوع" style="flex:none;width:auto"><option value="mine">ملاحظة</option><option value="q">سؤال</option><option value="todo">مهمة</option></select><textarea id="ncnt" rows="1" maxlength="2000" placeholder="اكتب…" aria-label="الملاحظة"></textarea><button type="submit" class="nb teal" style="width:44px;padding:0" aria-label="احفظ">' + nci('plus') + '</button></form>';
  f.querySelector('form').onsubmit = function (e) { e.preventDefault(); var t = f.querySelector('#ncnt'), v = t.value.trim(); if (!v) return; ncSend({ t: 'note', k: f.querySelector('#ncnk').value, v: { txt: v, p: r.mode === 'book' ? r.page : 0 } }); t.value = ''; };
}
function ncSrUpdate() {                                                // يشتغل فقط: موافقة + مايك مفتوح + متصفح يدعم
  var r = NR; if (!r) return; var want = r.consent.indexOf(r.me.id) >= 0 && r.micOn && ncSrOk();
  if (!want) { if (r.sr) { r.srOn = 0; try { r.sr.abort(); } catch (e) { /* */ } r.sr = null; } return; } if (r.sr) return;
  var S = window.SpeechRecognition || window.webkitSpeechRecognition, sr = new S(); sr.lang = 'ar-EG'; sr.continuous = true; sr.interimResults = false; r.sr = sr; r.srOn = 1;
  sr.onresult = function (e) { for (var i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) { var t = e.results[i][0].transcript.trim(); if (t.length > 1) ncSend({ t: 'note', k: 'tr', v: { txt: t, p: r.mode === 'book' ? r.page : 0 } }); } };
  sr.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { r.srOn = 0; r.sr = null; ncToast('المتصفح رفض التعرف على الكلام', 'err'); } };
  sr.onend = function () { if (NR === r && r.sr === sr) { try { sr.start(); } catch (e) { r.sr = null; r.srOn = 0; } } };
  try { sr.start(); } catch (e) { r.sr = null; r.srOn = 0; }
}
Object.assign(NCA, {
  aiTool: function (v) { NR.ai.tool = v; NR.ai.err = ''; ncSideUi(); }, aiLvl: function (v) { NR.ai.level = v; ncSideUi(); },
  aiCtxClear: function () { NR.aiCtx = null; ncSideUi(); }, aiRun: function () { ncAiRun(); },
  aiPost: function () { var a = NR.ai.res; if (!a) return; ncSend({ t: 'aimsg', text: ncAiText(a), kind: a._k, ref: a.quote ? { p: a.p, q: a.quote.slice(0, 200) } : null }); ncToast('اتنشر في المحادثة', 'ok'); },
  aiSave: function () { var a = NR.ai.res; if (!a) return; ncSend({ t: 'note', k: 'ai', v: { ai: a, p: a.p || 0 } }); ncToast('اتحفظ في «الخلاصة»', 'ok'); },
  aiBoard: function () { var a = NR.ai.res; if (NR.mode !== 'board') NCA.mode('board'); setTimeout(function () { ncBoardDiagram(a, a.title); }, 120); },
  aiStick: function () { var a = NR.ai.res; if (!a || !a.qs) return; if (NR.mode !== 'board') NCA.mode('board'); setTimeout(function () { var c = ncS2W(NBD.W / 2, NBD.H / 2), t = Date.now(), els = a.qs.map(function (q, i) { return { id: ncBid() + i, k: 'sticky', z: t + i, x: c.x - 330 + (i % 3) * 230, y: c.y - 230 + Math.floor(i / 3) * 230, w: 210, h: 210, fill: NBD_PAPER[i % 6], txt: q.q, votes: [], fs: 17 }; }); ncBoardSend(els.map(function (e) { return { op: 'put', v: e }; }), els.map(function (e) { return { op: 'del', id: e.id }; })); ncBoardFit(); }, 120); },
  aiGo: function (p) { NCA.goto(p); },
  aiNotes: function () { var r = NR; if (ncAiReady()) return; var tr = r.notes.filter(function (n) { return n.k === 'tr'; }).map(function (n) { return n.name + ': ' + n.txt; }).join('\n').slice(-8000), hl = Object.keys(r.hls).map(function (k) { return r.hls[k].q; }).filter(Boolean).slice(0, 30);
    var b = NCX.root.querySelector('[data-nc="aiNotes"]'); if (b) { b.disabled = true; b.innerHTML = '<span class="nthink"><i><b></b><b></b><b></b></i> بيلخّص…</span>'; }
    hxFetch('POST', '/v1/ai/food', { mode: 'ncnotes', topic: (r.room.title + ' — ' + (r.room.topic || '')).slice(0, 300), tr: tr, hl: hl }, true).then(function (j) { if (NR !== r) return; if (j.ok === false) { ncToast(j.reason || 'ماقدرناش نلخّص', 'err'); return ncSideUi(); } j._k = 'notes'; ncSend({ t: 'note', k: 'ai', v: { ai: j } }); ncToast('الملخص اتحفظ في الملاحظات و«الخلاصة»', 'ok'); }, function (e) { ncToast(e.message, 'err'); ncSideUi(); }); },
  consent: function () { var r = NR, on = r.consent.indexOf(r.me.id) < 0; if (on && !confirm('توافق إن كلامك وانت فاتح المايك يتحوّل لنص ويتحفظ في الغرفة دي؟\nالتعرف على الكلام بيتم بخدمة المتصفح' + (ncSrOk() ? ' (في Chrome: Google)' : '') + '. تقدر تسحب موافقتك في أي وقت.')) return; ncSend({ t: 'consent', on: on }); if (!on) { r.consent = r.consent.filter(function (x) { return x !== r.me.id; }); } else r.consent.push(r.me.id); ncSrUpdate(); ncSideUi(); },
  noteDel: function (id) { ncSend({ t: 'note', op: 'del', id: id }); }
});
