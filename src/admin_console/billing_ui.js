// 2.80 اشتراكات «زنها Pro» — المرحلة 1 في لوحة المالك: «الخطط والأسعار» و«وسائل الدفع».
// كل تعديل بيتحفظ مسودة لوحده، ومفيش حاجة بتوصل للأخصائيين غير بعد «انشر التعديلات» + «اظهر الأسعار» (مقفول افتراضياً).
// مفيش أي رقم محفظة أو حساب أو مفتاح هنا: المالك بيكتب البيانات، ومفاتيح البوابات Worker Secrets بس.
(() => {
  'use strict';
  const B = { cat: null, cur: 'EGP', saveT: 0, saving: 0, pm: null, open: {} };
  const Z = () => window.ZC, $ = (s) => document.querySelector(s);
  const CUR_L = { EGP: 'ج.م', SAR: 'ر.س', USD: '$' }, DUR_L = { 1: 'شهر', 3: '3 شهور', 6: '6 شهور', 12: 'سنة' }, LIM_L = [['clients', 'العملاء النشطين'], ['seats', 'الأخصائيين (المقاعد)'], ['ai', 'طلبات ذكية/شهر'], ['coffeeHours', 'ساعات قهوة/شهر'], ['bookMB', 'حجم الكتاب (ميجا)'], ['designsPerMonth', 'تصاميم/شهر']];
  const KIND_IC = { vfcash: '📱', instapay: '⚡', bank: '🏦', paymob: '💳', fawry: '🧾', stripe: '💳', moyasar: '💳', tap: '💳' };
  const DET = { vfcash: [['wallet', 'رقم المحفظة'], ['name', 'اسم صاحب المحفظة']], instapay: [['addr', 'عنوان إنستاباي (IPA)'], ['link', 'رابط إنستاباي (https)'], ['name', 'اسم صاحب الحساب']], bank: [['bank', 'اسم البنك'], ['name', 'اسم صاحب الحساب'], ['acct', 'رقم الحساب'], ['iban', 'IBAN'], ['swift', 'SWIFT (اختياري)']] };
  const draftData = () => (B.cat.draft || B.cat.live).data;
  const num = (v) => Number(v || 0).toLocaleString('en-US');
  const perMo = (v, m) => m ? Math.round(v / m) : 0;
  // ---------- الخطط والأسعار
  function plansPage() {
    const { esc, ic, head } = Z(); const C = B.cat; if (!C) return head('جارٍ التحميل…') + '<div class="panel empty">جارٍ تحميل الكتالوج…</div>';
    const d = draftData(), dc = C.draft ? C.diff.length : 0, P = d.plans;
    const bar = '<div class="panel bbar"><div class="bst"><b>' + (C.draft ? 'مسودة فيها ' + dc + ' تعديل' : 'منشور النسخة <span class="num">' + C.live.ver + '</span>') + '</b><span class="small muted">' + (C.draft ? 'المنشور النسخة ' + C.live.ver + ' · التعديلات بتتحفظ لوحدها' : 'أي تعديل هيتحفظ مسودة لحد ما تنشره') + (B.saving ? ' · بيتحفظ…' : '') + '</span></div>'
      + '<button class="btn" data-b="pub"' + (dc ? '' : ' disabled') + ' aria-label="انشر التعديلات">' + ic('upload') + 'انشر التعديلات</button>' + (C.draft ? '<button class="btn ghost" data-b="discard" aria-label="الغِ المسودة">الغِ المسودة</button>' : '')
      + '<label class="sw"><input type="checkbox" data-b="vis"' + (C.visible ? ' checked' : '') + ' aria-label="اظهر الأسعار للأخصائيين"><span></span>اظهر الأسعار للأخصائيين</label></div>'
      + (C.visible ? '' : '<p class="small muted bnote">الأسعار مخفية: الأخصائيين والتجربة شغالين زي النهارده. تقدر تجرّب الصفحة بنفسك من «زنها Pro» لو حطيت بريدك هنا: <input id="bprev" dir="ltr" placeholder="you@example.com" value="' + esc((C.preview || []).join(', ')) + '" aria-label="بريد التجربة"> <button class="btn sm ghost" data-b="prev">احفظ</button></p>')
      + (dc ? '<details class="panel bdiff"><summary>' + dc + ' تعديل عن المنشور</summary><ul>' + C.diff.slice(0, 40).map((x) => '<li class="k-' + x.k + '">' + esc(x.t) + '</li>').join('') + '</ul></details>' : '');
    const tabs = '<div class="chips" role="tablist">' + C.curs.map((c) => '<button class="chip" role="tab" data-b="cur" data-v="' + c + '" aria-pressed="' + (B.cur === c) + '">' + CUR_L[c] + ' ' + c + '</button>').join('') + '</div>';
    const cell = (id, m) => { const v = +d.prices[id][B.cur][m] || 0, m1 = +d.prices[id][B.cur][1] || 0, pm = perMo(v, m), save = m > 1 && m1 ? Math.round((1 - v / (m1 * m)) * 100) : 0;
      const prevM = [1, 3, 6, 12][[1, 3, 6, 12].indexOf(m) - 1], worse = prevM && perMo(+d.prices[id][B.cur][prevM] || 0, prevM) < pm;
      return '<td><input class="pin num" type="number" min="0" inputmode="numeric" data-pr="' + id + ':' + m + '" value="' + v + '" aria-label="' + esc(P.find((p) => p.id === id).name + ' ' + DUR_L[m]) + '">' + (m > 1 ? '<span class="small ' + (worse ? 'bw' : 'muted') + '">≈ ' + num(pm) + '/شهر' + (save ? ' · وفّر ' + save + '٪' : '') + (worse ? ' · أغلى من المدة الأقصر' : '') + '</span>' : '') + '</td>'; };
    const prices = '<div class="panel"><h2>' + ic('tag') + 'جدول الأسعار<span class="aside">' + tabs + '</span></h2><div class="tblwrap"><table class="ptbl"><thead><tr><th>الباقة</th>' + [1, 3, 6, 12].map((m) => '<th>' + DUR_L[m] + '</th>').join('') + '</tr></thead><tbody>'
      + P.filter((p) => p.id !== 'free').map((p) => '<tr><th>' + esc(p.name) + '</th>' + [1, 3, 6, 12].map((m) => cell(p.id, m)).join('') + '</tr>').join('') + '</tbody></table></div>'
      + '<p><button class="btn sm ghost" data-b="calc" aria-label="احسب المدد من الشهري">احسب المدد من الشهري (5٪ · 10٪ · شهرين هدية)</button> <span class="small muted">بيملا الخانات بس، وإنت تعدّل.</span></p></div>';
    const fv = (v) => v === 'credit' ? 'credit' : v ? 'y' : 'n';
    const card = (p) => '<details class="panel pcard"' + (B.open[p.id] ? ' open' : '') + ' data-pc="' + p.id + '"><summary><b>' + esc(p.name) + '</b>' + (p.badge ? ' <span class="pill p-active">' + esc(p.badge) + '</span>' : '') + (p.visible ? '' : ' <span class="pill p-off">مخفية</span>') + '<span class="small muted"> · ' + (p.limits.clients == null ? 'من غير حد' : num(p.limits.clients) + ' عميل') + '</span></summary>'
      + '<div class="two"><label class="fl">الاسم<input data-pf="' + p.id + ':name" value="' + esc(p.name) + '"></label><label class="fl">الشارة<input data-pf="' + p.id + ':badge" value="' + esc(p.badge) + '" placeholder="مثلاً: الأكثر اختياراً"></label></div>'
      + '<label class="fl">لمين (سطرين بالكتير)<input data-pf="' + p.id + ':tagline" value="' + esc(p.tagline) + '"></label>'
      + '<div class="chks"><label><input type="checkbox" data-pf="' + p.id + ':visible"' + (p.visible ? ' checked' : '') + '>ظاهرة</label><label><input type="checkbox" data-pf="' + p.id + ':highlight"' + (p.highlight ? ' checked' : '') + '>«الأكثر اختياراً» (مميّزة)</label>'
      + (p.id !== 'free' ? '<label><input type="checkbox" data-pf="' + p.id + ':buy"' + (p.buy ? ' checked' : '') + '>شراء مباشر (لو مقفول: «كلّمنا»)</label>' : '') + '<label>الترتيب <input class="pin num sm" type="number" min="1" max="9" data-pf="' + p.id + ':order" value="' + p.order + '"></label></div>'
      + '<h4>الحدود <span class="small muted">(فاضي = من غير حد)</span></h4><div class="lims">' + LIM_L.map(([k, l]) => '<label class="fl">' + l + '<input class="num" type="number" min="0" inputmode="numeric" data-pl="' + p.id + ':' + k + '" value="' + (p.limits[k] == null ? '' : p.limits[k]) + '"></label>').join('') + '</div>'
      + '<h4>المميزات</h4>' + C.feat.map((g) => '<div class="fgrp"><b class="small">' + esc(g[1]) + '</b>' + g[2].map(([k, l]) => '<label class="frow"><span>' + esc(l) + '</span><select data-pft="' + p.id + ':' + k + '" aria-label="' + esc(l) + '"><option value="y"' + (fv(p.features[k]) === 'y' ? ' selected' : '') + '>✓ متاحة</option><option value="credit"' + (fv(p.features[k]) === 'credit' ? ' selected' : '') + '>من الرصيد</option><option value="n"' + (fv(p.features[k]) === 'n' ? ' selected' : '') + '>— مش متاحة</option></select></label>').join('') + '</div>').join('')
      + '<label class="fl">المميزات اللي على الكارت (سطر لكل ميزة، 4 بالكتير، بالنتيجة مش باسم الشاشة)<textarea rows="4" data-pf="' + p.id + ':points">' + esc((p.points || []).join('\n')) + '</textarea></label>'
      + '<label class="fl">الدعم<input data-pf="' + p.id + ':support" value="' + esc(p.support) + '"></label></details>';
    const addons = '<div class="panel"><h2>' + ic('plus') + 'الإضافات</h2><div class="tblwrap"><table><thead><tr><th>الإضافة</th><th>النوع</th>' + C.curs.map((c) => '<th>' + c + '</th>').join('') + '<th>مفعّلة</th></tr></thead><tbody>'
      + d.addons.map((a, i) => '<tr><td><input data-ad="' + i + ':name" value="' + esc(a.name) + '" aria-label="اسم الإضافة"></td><td><select data-ad="' + i + ':kind" aria-label="النوع"><option value="monthly"' + (a.kind === 'monthly' ? ' selected' : '') + '>شهري</option><option value="once"' + (a.kind === 'once' ? ' selected' : '') + '>مرة واحدة</option></select></td>'
        + C.curs.map((c) => '<td><input class="pin num" type="number" min="0" data-ad="' + i + ':p:' + c + '" value="' + (a.prices[c] == null ? '' : a.prices[c]) + '" placeholder="—" aria-label="' + esc(a.name + ' ' + c) + '"></td>').join('') + '<td><input type="checkbox" data-ad="' + i + ':on"' + (a.on ? ' checked' : '') + ' aria-label="مفعّلة"></td></tr>').join('') + '</tbody></table></div><p class="small muted">الخانة الفاضية = الإضافة مش معروضة بالعملة دي.</p></div>';
    const cbc = Object.keys(d.currencyByCountry).map((k) => k + ':' + d.currencyByCountry[k]).join(', ');
    const gen = '<div class="panel"><h2>' + ic('gauge') + 'إعدادات عامة</h2><div class="lims"><label class="fl">أيام التجربة<input class="num" type="number" min="0" max="60" data-g="trialDays" value="' + d.trialDays + '"></label>'
      + '<label class="fl">باقة التجربة<select data-g="trialPlan">' + P.map((p) => '<option value="' + p.id + '"' + (d.trialPlan === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('') + '</select></label>'
      + '<label class="fl">واتساب الدعم (بمفتاح الدولة)<input dir="ltr" data-g="contactWa" value="' + esc(d.contactWa) + '" placeholder="+20…"></label>'
      + '<label class="fl">حد عرض المؤسسين<input class="num" type="number" min="1" data-g="founders.limit" value="' + d.founders.limit + '"></label></div>'
      + '<div class="chks"><label><input type="checkbox" data-g="founders.on"' + (d.founders.on ? ' checked' : '') + '>عرض المؤسسين (السعر ثابت طول ما الاشتراك شغال)</label><label><input type="checkbox" data-g="vatIncluded"' + (d.vatIncluded ? ' checked' : '') + '>الأسعار شاملة الضريبة (أكّدها مع المحاسب)</label></div>'
      + '<div class="chks"><span class="small muted">المدد المعروضة:</span>' + [12, 6, 3, 1].map((m) => '<label><input type="checkbox" data-gd="' + m + '"' + (d.durations.indexOf(m) >= 0 ? ' checked' : '') + '>' + DUR_L[m] + '</label>').join('') + '</div>'
      + '<label class="fl">العملة حسب البلد (رمز البلد:العملة، و* للباقي)<input dir="ltr" data-g="cbc" value="' + esc(cbc) + '"></label></div>';
    const vers = '<div class="panel"><h2>' + ic('clock') + 'سجل النسخ</h2><div class="tblwrap"><table><thead><tr><th>النسخة</th><th>الحالة</th><th>الوقت</th><th>مين</th><th></th></tr></thead><tbody>' + C.versions.map((v) => '<tr><td class="num">' + v.ver + '</td><td>' + ({ live: '<span class="pill p-active">منشورة</span>', draft: '<span class="pill p-trial">مسودة</span>', old: 'قديمة' }[v.status] || v.status) + '</td><td class="small">' + Z().fmtDT(v.created) + '</td><td class="small ltr">' + esc(v.by) + '</td><td>' + (v.status === 'old' ? '<button class="lnk" data-b="cmp" data-v="' + v.ver + '">قارن</button> · <button class="lnk" data-b="restore" data-v="' + v.ver + '">رجّع النسخة دي</button>' : '') + '</td></tr>').join('') + '</tbody></table></div><div id="bcmp"></div></div>';
    return head('الأسعار «مقترحة» من ملف الأسعار، وإنت بتعدّلها. الاشتراكات الشغالة سعرها ثابت مهما اتغيّر هنا.') + bar + prices + '<div class="pcards">' + P.map(card).join('') + '</div>' + addons + gen + vers;
  }
  // ---- تعديل المسودة (بيتحفظ لوحده بعد ثانية)
  function edit(fn) { const d = JSON.parse(JSON.stringify(draftData())); fn(d); if (!B.cat.draft) B.cat.draft = { ver: 0, data: d }; else B.cat.draft.data = d; clearTimeout(B.saveT); B.saving = 1; B.saveT = setTimeout(saveDraft, 700); }
  async function saveDraft() { try { const j = await Z().api('PUT', '/api/billing/catalog', { data: B.cat.draft.data, note: 'auto' }); B.cat.diff = j.diff; B.cat.draft.data = j.data; if (!B.cat.draft.ver) await loadCat(); } catch (e) { Z().toast(e.message); } B.saving = 0; keepFocus(Z().render); }
  function keepFocus(f) { const a = document.activeElement, k = a && ['pr', 'pf', 'pl', 'pft', 'ad', 'g', 'gd'].map((x) => a.getAttribute('data-' + x) ? '[data-' + x + '="' + a.getAttribute('data-' + x) + '"]' : '').filter(Boolean)[0], pos = a && a.selectionStart; f(); if (k) { const e = $(k); if (e) { e.focus(); try { if (pos != null) e.setSelectionRange(pos, pos); } catch (x) { /* number */ } } } }
  async function loadCat() { B.cat = await Z().api('GET', '/api/billing/catalog'); }
  const charm = (v, m1) => m1 % 10 === 9 ? Math.max(9, Math.round((v + 1) / 10) * 10 - 1) : Math.round(v);
  document.addEventListener('input', (e) => {
    const t = e.target, D = t.dataset; if (!B.cat || !(D.pr || D.pf || D.pl || D.ad || D.g)) return; if (t.type === 'checkbox' || t.tagName === 'SELECT') return;
    edit((d) => {
      if (D.pr) { const [id, m] = D.pr.split(':'); d.prices[id][B.cur][m] = t.value === '' ? 0 : +t.value; }
      if (D.pf) { const [id, k] = D.pf.split(':'), p = d.plans.find((x) => x.id === id); p[k] = k === 'points' ? t.value.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 4) : k === 'order' ? +t.value : t.value; }
      if (D.pl) { const [id, k] = D.pl.split(':'); d.plans.find((x) => x.id === id).limits[k] = t.value === '' ? null : +t.value; }
      if (D.ad) { const [i, k, c] = D.ad.split(':'), a = d.addons[+i]; if (k === 'p') a.prices[c] = t.value === '' ? null : +t.value; else a[k] = t.value; }
      if (D.g) { if (D.g === 'cbc') { const o = {}; t.value.split(',').forEach((x) => { const m = /^\s*([A-Za-z]{2}|\*)\s*:\s*(EGP|SAR|USD)\s*$/i.exec(x); if (m) o[m[1].toUpperCase()] = m[2].toUpperCase(); }); if (Object.keys(o).length) d.currencyByCountry = o; } else if (D.g === 'founders.limit') d.founders.limit = +t.value; else d[D.g] = D.g === 'trialDays' ? +t.value : t.value; }
    });
  });
  document.addEventListener('change', (e) => {
    const t = e.target, D = t.dataset; if (!B.cat) return;
    if (D.b === 'vis') { const on = t.checked; if (!confirm(on ? 'إظهار الأسعار لكل الأخصائيين في «زنها Pro»؟ (النسخة المنشورة بس)' : 'إخفاء الأسعار؟ الأخصائيين هيرجعوا يشتغلوا زي النهارده.')) { t.checked = !on; return; } Z().api('POST', '/api/billing/visible', { on }).then(() => { B.cat.visible = on; Z().toast(on ? 'الأسعار ظاهرة للأخصائيين' : 'الأسعار اتخفت'); Z().render(); }).catch((x) => Z().toast(x.message)); return; }
    if (t.type === 'checkbox' && (D.pf || D.ad || D.g || D.gd)) return edit((d) => {
      if (D.pf) { const [id, k] = D.pf.split(':'); d.plans.find((x) => x.id === id)[k] = t.checked; }
      if (D.ad) d.addons[+D.ad.split(':')[0]].on = t.checked;
      if (D.g === 'founders.on') d.founders.on = t.checked; else if (D.g) d[D.g] = t.checked;
      if (D.gd) { const m = +D.gd; d.durations = t.checked ? d.durations.concat([m]).sort((a, b) => b - a) : d.durations.filter((x) => x !== m); }
    });
    if (t.tagName === 'SELECT' && (D.pft || D.ad || D.g)) return edit((d) => {
      if (D.pft) { const [id, k] = D.pft.split(':'); d.plans.find((x) => x.id === id).features[k] = t.value === 'credit' ? 'credit' : t.value === 'y'; }
      if (D.ad) d.addons[+D.ad.split(':')[0]].kind = t.value; if (D.g) d[D.g] = t.value;
    });
  });
  document.addEventListener('toggle', (e) => { const p = e.target.dataset && e.target.dataset.pc; if (p) B.open[p] = e.target.open; }, true);
  // ---------- وسائل الدفع
  function pmPage() {
    const { esc, ic, head } = Z(), M = B.pm; if (!M) return head('جارٍ التحميل…') + '<div class="panel empty">جارٍ تحميل الوسائل…</div>';
    const warn = M.noPay.length ? '<div class="err" role="alert">مفيش ولا وسيلة دفع شغالة لـ: ' + M.noPay.map(esc).join('، ') + '</div>' : '';
    const card = (m) => {
      const prev = m.gate ? '' : '<div class="pmprev" aria-label="معاينة زي ما الأخصائي هيشوفها"><span class="small muted">معاينة عند الأخصائي</span><b>' + esc(m.label) + '</b>' + (DET[m.kind] || []).filter(([k]) => m.details[k]).map(([k, l]) => '<div class="kr"><span class="small muted">' + l + '</span><span class="ltr">' + esc(m.details[k]) + '</span></div>').join('') + '<p class="small">' + esc(m.instructions || 'اكتب تعليمات الدفع هنا') + '</p><span class="small muted">' + esc(m.eta) + '</span></div>';
      return '<div class="panel pmcard" data-pm="' + m.id + '"><div class="pmh"><span class="pmic" aria-hidden="true">' + (KIND_IC[m.kind] || '💳') + '</span><input class="pml" data-m="label" value="' + esc(m.label) + '" aria-label="اسم الوسيلة">'
        + '<label class="sw"><input type="checkbox" data-pmt="' + m.id + '"' + (m.enabled ? ' checked' : '') + ((m.gate && !m.configured) || (!m.gate && !m.ready && !m.enabled) ? ' disabled' : '') + ' aria-label="تشغيل ' + esc(m.label) + '"><span></span>' + (m.enabled ? 'شغالة' : 'مقفولة') + '</label></div>'
        + (m.gate ? '<p class="pill ' + (m.configured ? 'p-active' : 'p-off') + '">' + (m.configured ? 'المفاتيح متظبطة على الخادم' : 'المفاتيح مش متظبطة') + '</p><p class="small muted">بتتظبط من Cloudflare بإيدك: Worker Secret باسم <code class="ltr">' + esc(m.secret) + '</code> على خادم الإدارة وخادم الأخصائيين. ومفيش هنا أي خانة لمفتاح. المسار نفسه (الدفع بالكارت) في المرحلة 4.</p>'
          : '<div class="two">' + (DET[m.kind] || []).map(([k, l]) => '<label class="fl">' + l + '<input dir="ltr" data-md="' + k + '" value="' + esc(m.details[k] || '') + '"' + (k === 'link' ? ' placeholder="https://…"' : '') + '></label>').join('') + '</div>'
            + '<label class="fl">التعليمات اللي هتظهر للأخصائي<textarea rows="3" data-m="instructions" placeholder="مثلاً: حوّل المبلغ بالظبط واكتب الرقم المرجعي في ملاحظة التحويل">' + esc(m.instructions) + '</textarea></label>' + (m.ready ? '' : '<p class="small bw">اكتب ' + (m.kind === 'vfcash' ? 'رقم المحفظة' : m.kind === 'instapay' ? 'العنوان أو الرابط' : 'رقم الحساب أو الـIBAN') + ' علشان تقدر تشغّلها.</p>'))
        + '<div class="lims"><label class="fl">البلاد (رموز، و* للكل)<input dir="ltr" data-m="countries" value="' + esc(m.countries.join(',')) + '"></label><label class="fl">مدة التفعيل المتوقعة<input data-m="eta" value="' + esc(m.eta) + '"></label><label class="fl">ملاحظة الرسوم<input data-m="fee_note" value="' + esc(m.fee_note) + '"></label><label class="fl">الترتيب<input class="num" type="number" min="0" max="99" data-m="order" value="' + m.order + '"></label></div>'
        + prev + '<p><button class="btn sm" data-pms="' + m.id + '" aria-label="احفظ ' + esc(m.label) + '">' + ic('checkCircle') + 'احفظ</button></p></div>';
    };
    return head('اكتب بيانات كل وسيلة وشغّلها. الأخصائي بيشوف الوسائل الشغالة لبلده بس، ووقت الدفع بس.') + warn + '<div class="pmgrid">' + M.methods.map(card).join('') + '</div>';
  }
  const pmCollect = (id) => { const el = $('[data-pm="' + id + '"]'), m = B.pm.methods.find((x) => x.id === id), o = { id, details: {} }; el.querySelectorAll('[data-m]').forEach((i) => { const k = i.dataset.m; o[k] = k === 'countries' ? i.value.split(',').map((x) => x.trim()).filter(Boolean) : k === 'order' ? +i.value : i.value; }); el.querySelectorAll('[data-md]').forEach((i) => { o.details[i.dataset.md] = i.value.trim(); }); return Object.assign({}, m, o); };
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-b],[data-pms]'); if (!b || !Z()) return; const k = b.dataset.b, z = Z();
    try {
      if (b.dataset.pms) { await z.api('PUT', '/api/billing/methods', { methods: [pmCollect(b.dataset.pms)] }); B.pm = await z.api('GET', '/api/billing/methods'); z.toast('اتحفظت'); return z.render(); }
      if (k === 'cur') { B.cur = b.dataset.v; return z.render(); }
      if (k === 'calc') { if (!confirm('هملا خانات 3 و6 شهور والسنة من سعر الشهر (5٪ و10٪ وشهرين هدية) لكل العملات؟ تقدر تعدّلها بعدها.')) return; return edit((d) => d.plans.forEach((p) => { if (p.id === 'free') return; ['EGP', 'SAR', 'USD'].forEach((c) => { const x = d.prices[p.id][c], m1 = +x[1] || 0; if (!m1) return; x[3] = charm(m1 * 3 * 0.95, m1); x[6] = charm(m1 * 6 * 0.9, m1); x[12] = m1 * 10; }); })); }
      if (k === 'pub') { const L = B.cat.diff; if (!confirm('هتنشر ' + L.length + ' تعديل:\n• ' + L.slice(0, 12).map((x) => x.t).join('\n• ') + (L.length > 12 ? '\n…' : '') + '\n\nالاشتراكات الشغالة مش هتتأثر (السعر بيتثبت وقت الشراء).' + (B.cat.visible ? '' : '\nوالأسعار لسه مخفية عن الأخصائيين.'))) return; const j = await z.api('POST', '/api/billing/catalog/publish'); await loadCat(); z.toast('اتنشرت النسخة ' + j.ver); return z.render(); }
      if (k === 'discard') { if (!confirm('إلغاء كل التعديلات اللي في المسودة؟')) return; await z.api('DELETE', '/api/billing/catalog'); await loadCat(); return z.render(); }
      if (k === 'restore') { if (!confirm('ترجع النسخة ' + b.dataset.v + ' كمسودة؟ (مش هتتنشر غير لما تدوس «انشر»)')) return; await z.api('POST', '/api/billing/catalog/restore', { ver: +b.dataset.v }); await loadCat(); z.toast('النسخة ' + b.dataset.v + ' بقت مسودة'); return z.render(); }
      if (k === 'cmp') { const j = await z.api('GET', '/api/billing/catalog/diff?a=' + b.dataset.v + '&b=' + B.cat.live.ver); $('#bcmp').innerHTML = '<h4>النسخة ' + b.dataset.v + ' ← المنشورة ' + B.cat.live.ver + '</h4>' + (j.diff.length ? '<ul class="bdiffl">' + j.diff.map((x) => '<li class="k-' + x.k + '">' + z.esc(x.t) + '</li>').join('') + '</ul>' : '<p class="small muted">مفيش فرق</p>'); return; }
      if (k === 'prev') { const L = ($('#bprev').value || '').split(/[,\s]+/).filter(Boolean); const j = await z.api('POST', '/api/billing/preview', { emails: L }); B.cat.preview = j.preview; z.toast(j.preview.length ? 'تقدر تشوف الصفحة من «زنها Pro» بالبريد ده' : 'اتشالت قايمة التجربة'); return z.render(); }
    } catch (x) { z.toast(x.message); }
  });
  document.addEventListener('change', async (e) => {
    const id = e.target.dataset && e.target.dataset.pmt; if (!id) return; const z = Z(), on = e.target.checked;
    try { await z.api('PUT', '/api/billing/methods', { methods: [pmCollect(id)] }); await z.api('POST', '/api/billing/methods/' + id + '/toggle', { on }); z.toast(on ? 'الوسيلة شغالة' : 'الوسيلة اتقفلت'); } catch (x) { z.toast(x.message); }
    B.pm = await z.api('GET', '/api/billing/methods'); z.render();
  });
  // ---------- 2.81 المدفوعات: طابور الدفع اليدوي. الموافقة = رخصة جديدة بتتوقّع هنا في المتصفح بمفتاح المالك (فيها الباقة والحدود)
  const PL_L = { free: 'بداية', basic: 'أساسي', pro: 'احترافي', clinic: 'عيادة' }, ST_L = { review: ['قيد المراجعة', 'k-warn'], approved: ['اتفعّل', 'k-ok'], rejected: ['مرفوضة', 'k-err'], cancelled: ['ألغاها الأخصائي', 'k-mut'] };
  const plName = (id) => { const c = B.cat && (B.cat.live || {}).data; const p = c && (c.plans || []).find((x) => x.id === id); return (p && p.name) || PL_L[id] || id; };
  const fD = (t) => t ? new Date(t * 1000).toLocaleDateString('ar-EG-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }) : '—';
  function paysPage() {
    const { esc, ic, head, keyOn, keyBox } = Z(), P = B.pays; if (!P) return head('جارٍ التحميل…') + '<div class="panel empty">جارٍ تحميل المدفوعات…</div>';
    const tab = (k, t) => '<button class="chip' + (B.pst === k ? ' on' : '') + '" data-b="pst" data-v="' + k + '" aria-pressed="' + (B.pst === k) + '">' + t + '</button>';
    const tabs = '<div class="chips" role="group" aria-label="فلتر المدفوعات">' + tab('review', 'قيد المراجعة' + (P.review ? ' <b class="num">' + P.review + '</b>' : '')) + tab('done', 'اتحسمت') + tab('all', 'الكل') + '</div>';
    const rows = P.payments.map((x) => {
      const st = ST_L[x.status] || [x.status, 'k-mut'], rv = x.status === 'review', lim = x.lim || {};
      return '<article class="panel paycard" data-pay="' + esc(x.id) + '"><div class="payh"><div><b>' + esc(x.name || x.email) + '</b> <span class="small muted" dir="ltr">' + esc(x.email) + '</span></div><span class="kchip ' + st[1] + '">' + st[0] + '</span></div>'
        + '<div class="payg"><div><small>الباقة</small><b>' + esc(plName(x.plan)) + ' · ' + (DUR_L[x.months] || x.months + ' شهور') + '</b>' + (x.founder ? ' <span class="kchip k-ok">مؤسس</span>' : '') + '</div>'
        + '<div><small>المبلغ</small><b class="num">' + num(x.amount) + ' ' + esc(CUR_L[x.currency] || x.currency) + '</b></div><div><small>الوسيلة</small><b>' + esc(x.methodLabel) + '</b></div>'
        + '<div><small>الرقم المرجعي</small><b dir="ltr">' + esc(x.txn || '—') + '</b></div><div><small>اتبعت</small><b>' + esc(Z().fmtDT ? Z().fmtDT(x.created) : fD(x.created)) + '</b></div>'
        + '<div><small>' + (rv ? 'هيتفعّل' : 'الفترة') + '</small><b>' + fD(x.starts) + ' ← ' + fD(x.ends) + '</b></div></div>'
        + (rv ? '<p class="small muted">حسابه دلوقتي: ' + (x.specStatus === 'trial' ? 'تجربة' : x.specStatus === 'active' ? 'شغّال' : esc(x.specStatus || '—')) + (x.specExp ? ' لحد ' + fD(x.specExp) : '') + '. الحدود الجديدة: ' + (lim.clients == null ? 'بلا حد' : lim.clients) + ' عميل · ' + (lim.ai == null ? 'بلا حد' : lim.ai) + ' طلب ذكي في الشهر.</p>' : '')
        + (x.status === 'rejected' && x.note ? '<p class="small">السبب: ' + esc(x.note) + '</p>' : '') + (x.decided_by ? '<p class="small muted">' + esc(x.decided_by) + ' · ' + fD(x.decided_at) + '</p>' : '')
        + '<div class="payact">' + (x.receipt ? '<button class="btn ghost sm" data-b="rcpt" data-v="' + esc(x.id) + '" aria-label="اعرض إيصال ' + esc(x.name || x.email) + '">' + ic('file') + 'الإيصال</button>' : '<span class="small muted">' + (x.status === 'approved' || x.status === 'rejected' ? 'الإيصال اتمسح أو مش موجود' : 'لسه مارفعش إيصال') + '</span>')
        + (rv ? '<button class="btn sm" data-b="approve" data-v="' + esc(x.id) + '"' + (keyOn() ? '' : ' disabled') + ' aria-label="وافق وفعّل اشتراك ' + esc(x.name || x.email) + '">' + ic('check') + 'وافق وفعّل</button><button class="btn ghost sm" data-b="reject" data-v="' + esc(x.id) + '" aria-label="ارفض دفعة ' + esc(x.name || x.email) + '">ارفض</button>' : '') + '</div></article>';
    }).join('');
    return head('الدفع اليدوي (فودافون كاش وإنستاباي والتحويل): راجع الإيصال والمبلغ في حسابك، وبعدها «وافق وفعّل» بيطلّع رخصة بالباقة للأخصائي. الإيصالات بتتمسح بعد سنة.')
      + tabs + (P.review && B.pst === 'review' ? keyBox('الموافقة محتاجة مفتاح التوقيع (كلمة سر المدير)') : '') + '<div id="rcv"></div>' + (rows || '<div class="panel empty">' + (B.pst === 'review' ? 'مفيش مدفوعات مستنية مراجعة.' : 'مفيش مدفوعات.') + '</div>');
  }
  // ---------- 3.10 العروض الخاصة: خصم ٪ لمناسبة (اليوم الوطني مثلاً) لمدة محددة، على بلاد وباقات ومدد. الأسعار الأصلية مابتتغيّرش
  const CTRY_L = { '*': 'كل البلاد', EG: 'مصر', SA: 'السعودية', AE: 'الإمارات', KW: 'الكويت', QA: 'قطر', BH: 'البحرين', OM: 'عُمان' };
  const OPL_L = { basic: 'أساسي', pro: 'احترافي', clinic: 'عيادة' };
  const pad = (x) => String(x).padStart(2, '0'), toLocal = (t) => { if (!t) return ''; const d = new Date(t * 1000); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const fromLocal = (v) => { const t = Date.parse(v); return isFinite(t) ? Math.floor(t / 1000) : 0; };
  const nextDay = (mo, day) => { const n = new Date(), y = n.getFullYear(), a = new Date(y, mo - 1, day); if (a.getTime() + 3 * 864e5 < n.getTime()) a.setFullYear(y + 1); return Math.floor(a.getTime() / 1000); };
  const PRESETS = [
    ['sa_nd', 'اليوم الوطني السعودي', () => { const f = nextDay(9, 23); return { name: 'عرض اليوم الوطني', text: 'بمناسبة اليوم الوطني السعودي', countries: ['SA'], from: f, to: f + 4 * 86400 }; }],
    ['sa_fd', 'يوم التأسيس', () => { const f = nextDay(2, 22); return { name: 'عرض يوم التأسيس', text: 'بمناسبة يوم التأسيس', countries: ['SA'], from: f, to: f + 3 * 86400 }; }],
    ['blank', 'عرض فاضي', () => { const f = Math.floor(Date.now() / 1000); return { name: '', text: '', countries: ['*'], from: f, to: f + 7 * 86400 }; }]
  ];
  const ofrState = (o, t) => !o.on ? ['p-off', 'موقوف'] : t < o.from ? ['p-trial', 'مجدول'] : t >= o.to ? ['p-off', 'خلص'] : ['p-active', 'شغال دلوقتي'];
  function ofrPage() {
    const { esc, ic, head } = Z(), O = B.ofr; if (!O) return head('جارٍ التحميل…') + '<div class="panel empty">جارٍ تحميل العروض…</div>';
    const t = Math.floor(Date.now() / 1000), L = O.offers;
    const card = (o, i) => {
      const [cls, st] = ofrState(o, t), cs = o.countries || [];
      const cty = Object.keys(CTRY_L).map((c) => '<label class="ochk"><input type="checkbox" data-oc="' + c + '"' + (cs.indexOf(c) >= 0 ? ' checked' : '') + '>' + CTRY_L[c] + '</label>').join('');
      const pls = Object.keys(OPL_L).map((p) => '<label class="ochk"><input type="checkbox" data-op="' + p + '"' + (!(o.plans || []).length || o.plans.indexOf(p) >= 0 ? ' checked' : '') + '>' + OPL_L[p] + '</label>').join('');
      const drs = [1, 3, 6, 12].map((d) => '<label class="ochk"><input type="checkbox" data-od="' + d + '"' + (!(o.durs || []).length || o.durs.indexOf(d) >= 0 ? ' checked' : '') + '>' + DUR_L[d] + '</label>').join('');
      return '<div class="panel pmcard ofc" data-oi="' + i + '"><div class="pmh"><span class="pmic" aria-hidden="true">🎉</span><input class="pml" data-o="name" value="' + esc(o.name) + '" placeholder="اسم العرض (مثلاً: عرض اليوم الوطني)" aria-label="اسم العرض">'
        + '<label class="sw"><input type="checkbox" data-o="on"' + (o.on ? ' checked' : '') + ' aria-label="تفعيل العرض"><span></span>مفعّل</label></div>'
        + '<p><span class="pill ' + cls + '">' + st + '</span></p>'
        + '<label class="fl">الجملة اللي هتظهر للأخصائي<input data-o="text" value="' + esc(o.text) + '" placeholder="مثلاً: بمناسبة اليوم الوطني السعودي" maxlength="140"></label>'
        + '<div class="lims"><label class="fl">الخصم ٪<input class="num" type="number" min="1" max="90" data-o="pct" value="' + (o.pct || '') + '"></label>'
        + '<label class="fl">يبدأ<input type="datetime-local" data-o="from" value="' + toLocal(o.from) + '"></label><label class="fl">ينتهي<input type="datetime-local" data-o="to" value="' + toLocal(o.to) + '"></label></div>'
        + '<fieldset class="ofs"><legend>البلاد</legend>' + cty + '</fieldset><fieldset class="ofs"><legend>الباقات</legend>' + pls + '</fieldset><fieldset class="ofs"><legend>المدد</legend>' + drs + '</fieldset>'
        + '<p class="small muted">مثال: باقة سعرها 1,000 هتبقى ' + num(Math.max(1, Math.round(1000 * (100 - (o.pct || 0)) / 100))) + ' طول مدة العرض، والسعر القديم بيظهر مشطوب جنبها.</p>'
        + '<p class="obtns"><button class="btn sm" data-ob="save">' + ic('checkCircle') + 'احفظ العروض</button><button class="btn ghost sm" data-ob="del" data-v="' + i + '" aria-label="امسح ' + esc(o.name || 'العرض') + '">' + ic('trash') + 'امسح</button></p></div>';
    };
    return head('خصم لمناسبة معيّنة (اليوم الوطني، يوم التأسيس، رمضان…) لمدة محددة. بيظهر للأخصائيين في البلاد اللي تختارها بس، والخصم بيتحسب على الخادم وقت الدفع كمان.')
      + '<div class="panel"><b>عرض جديد</b><p class="obtns">' + PRESETS.map((p) => '<button class="btn sm' + (p[0] === 'blank' ? ' ghost' : '') + '" data-ob="new" data-v="' + p[0] + '">' + ic('plus') + esc(p[1]) + '</button>').join('') + '</p>'
      + '<p class="small muted">العرض بيشتغل بس لو الأسعار ظاهرة («اظهر الأسعار»). لو فيه أكتر من عرض شغال لنفس البلد، الأكبر خصم هو اللي بيتطبق.</p></div>'
      + (L.length ? '<div class="pmgrid">' + L.map(card).join('') + '</div>' : '<div class="panel empty">مفيش عروض لسه.</div>');
  }
  function ofrRead() {
    document.querySelectorAll('.ofc').forEach((el) => {
      const o = B.ofr.offers[+el.dataset.oi]; if (!o) return; const v = (k) => el.querySelector('[data-o="' + k + '"]');
      o.name = v('name').value.trim(); o.text = v('text').value.trim(); o.pct = +v('pct').value || 0; o.on = v('on').checked; o.from = fromLocal(v('from').value); o.to = fromLocal(v('to').value);
      o.countries = [...el.querySelectorAll('[data-oc]:checked')].map((x) => x.dataset.oc); if (o.countries.indexOf('*') >= 0) o.countries = ['*'];
      const pl = [...el.querySelectorAll('[data-op]:checked')].map((x) => x.dataset.op), dr = [...el.querySelectorAll('[data-od]:checked')].map((x) => +x.dataset.od);
      o.plans = pl.length === 3 ? [] : pl; o.durs = dr.length === 4 ? [] : dr; o._np = !pl.length; o._nd = !dr.length;
    });
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-ob]'); if (!b || !Z() || !B.ofr) return; const z = Z(), k = b.dataset.ob;
    try {
      ofrRead();
      if (k === 'new') { const P = PRESETS.find((p) => p[0] === b.dataset.v); B.ofr.offers.unshift(Object.assign({ id: '', pct: 20, plans: [], durs: [], on: false }, P[2]())); z.render(); z.toast('اتضاف العرض. راجع الخصم والتواريخ وفعّله واحفظ'); return; }
      if (k === 'del') { const o = B.ofr.offers[+b.dataset.v]; if (!confirm('تمسح «' + (o.name || 'العرض') + '»؟')) return; B.ofr.offers.splice(+b.dataset.v, 1); }
      if (k === 'save') for (const o of B.ofr.offers) { if (o._np) return z.toast('اختار باقة واحدة على الأقل في «' + (o.name || 'العرض') + '»'); if (o._nd) return z.toast('اختار مدة واحدة على الأقل في «' + (o.name || 'العرض') + '»'); }
      const j = await z.api('PUT', '/api/billing/offers', { offers: B.ofr.offers }); B.ofr.offers = j.offers; z.toast(k === 'del' ? 'اتمسح العرض' : 'اتحفظت العروض'); z.render();
    } catch (x) { z.toast(x.message || 'حصل خطأ'); }
  });
  async function loadPays() { const z = Z(); if (!B.cat) { try { await loadCat(); } catch (e) { } } B.pays = await z.api('GET', '/api/billing/payments?st=' + (B.pst || 'review')); }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-b="pst"],[data-b="rcpt"],[data-b="approve"],[data-b="reject"],[data-b="rcx"]'); if (!b || !Z()) return; const z = Z(), k = b.dataset.b, id = b.dataset.v;
    try {
      if (k === 'pst') { B.pst = id; B.pays = null; z.render(); await loadPays(); return z.render(); }
      if (k === 'rcx') { const v = $('#rcv'); if (v) { const u = v.dataset.u; if (u) URL.revokeObjectURL(u); v.innerHTML = ''; v.dataset.u = ''; } return; }
      if (k === 'rcpt') {
        const r = await fetch('/api/billing/payments/' + encodeURIComponent(id) + '/receipt', { credentials: 'same-origin', cache: 'no-store' }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'تعذّر فتح الإيصال');
        const bl = await r.blob(), u = URL.createObjectURL(bl), v = $('#rcv'); if (v.dataset.u) URL.revokeObjectURL(v.dataset.u); v.dataset.u = u;
        v.innerHTML = '<div class="panel rcbox"><div class="payh"><b>الإيصال</b><button class="btn ghost sm" data-b="rcx" aria-label="اقفل الإيصال">اقفل</button></div>' + (/pdf/.test(bl.type) ? '<a class="btn sm" href="' + u + '" target="_blank" rel="noopener">افتح ملف PDF</a>' : '<img src="' + u + '" alt="صورة إيصال الدفع">') + '</div>'; v.scrollIntoView({ block: 'nearest' }); return;
      }
      const x = (B.pays.payments || []).find((q) => q.id === id); if (!x) return;
      if (k === 'reject') { const note = prompt('سبب الرفض (هيوصل للأخصائي):', 'المبلغ مش مطابق أو الإيصال مش واضح'); if (note == null) return; await z.api('POST', '/api/billing/payments/' + id + '/reject', { note }); z.toast('اترفضت الدفعة'); await loadPays(); return z.render(); }
      if (k === 'approve') {
        if (!z.keyOn()) return z.toast('افتح مفتاح التوقيع الأول');
        if (!confirm('تفعيل «' + plName(x.plan) + '» لـ' + (x.name || x.email) + ' لحد ' + fD(x.ends) + '؟\nاتأكد إن ' + num(x.amount) + ' ' + (CUR_L[x.currency] || x.currency) + ' وصلت فعلاً.')) return;
        const lic = await z.license({ email: x.email, name: x.name || x.email, exp: x.ends, pl: x.plan, lim: x.lim || undefined });
        await z.api('POST', '/api/billing/payments/' + id + '/approve', { lic }); z.toast('اتفعّل الاشتراك لحد ' + fD(x.ends)); await loadPays(); return z.render();
      }
    } catch (x2) { z.toast(x2.message || 'حصل خطأ'); }
  });
  window.ZCP = Object.assign(window.ZCP || {}, {
    plans: { page: plansPage, load: async () => { if (!B.cat) await loadCat(); } },
    pm: { page: pmPage, load: async () => { if (!B.pm) B.pm = await Z().api('GET', '/api/billing/methods'); } },
    ofr: { page: ofrPage, load: async () => { B.ofr = await Z().api('GET', '/api/billing/offers'); } },
    pays: { page: paysPage, load: async () => { B.pst = B.pst || 'review'; await loadPays(); } }
  });
})();
