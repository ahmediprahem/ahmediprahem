// Color Foundation Lab — بيانات تجريبية فقط؛ لا اتصال بقاعدة بيانات ولا حفظ حقيقي.
'use strict';
(() => {
  // الأوزان وأحجام الملفات مقيسة من Google Fonts API (design-lab/typography/font-facts.json، 2026-12-05)
  const FONTS = [
    { id: 'plex', f: 'IBM Plex Sans Arabic', w: [100, 200, 300, 400, 500, 600, 700], kb: 315, files: 10, vf: false, inProd: true },
    { id: 'noto', f: 'Noto Sans Arabic', w: [100, 200, 300, 400, 500, 600, 700, 800, 900], kb: 193, files: 2, vf: true },
    { id: 'readex', f: 'Readex Pro', w: [200, 300, 400, 500, 600, 700], kb: 53, files: 2, vf: true },
    { id: 'alexandria', f: 'Alexandria', w: [100, 200, 300, 400, 500, 600, 700, 800, 900], kb: 60, files: 2, vf: true, inProd: true },
    { id: 'tajawal', f: 'Tajawal', w: [200, 300, 400, 500, 700, 800, 900], kb: 73, files: 8, vf: false },
    { id: 'cairo', f: 'Cairo', w: [200, 300, 400, 500, 600, 700, 800, 900], kb: 63, files: 2, vf: true }
  ];
  const PHR = ['البرنامج الغذائي اليومي', 'إدارة العملاء والمتابعات', 'الاحتياجات اليومية من الطاقة', 'البروتين والكربوهيدرات والدهون', 'إضافة وجبة جديدة إلى البرنامج', 'مجموع السعرات اليومية', 'الكمية الموصى بها لكل وجبة'];
  const SIZES = [['title', 'عنوان الصفحة', 30, 28, 32], ['h', 'عنوان القسم', 22, 20, 24], ['body', 'النص', 15, 14, 16], ['table', 'الجداول', 14, 13, 14], ['label', 'التسميات', 13, 12, 13], ['metric', 'المؤشرات', 32, 24, 36]];
  const MEALS = [
    ['الإفطار', '07:30', [['شوفان', 60, 228, 8.0, 40.0, 4.0], ['لبن رايب قليل الدسم', 200, 112, 9.6, 13.4, 2.4], ['موز', 120, 107, 1.3, 27.4, 0.4]]],
    ['الغداء', '14:00', [['صدر دجاج مشوي', 180, 297, 55.8, 0, 6.5], ['أرز أبيض مطبوخ', 200, 260, 5.4, 56.4, 0.6], ['سلطة خضراء', 150, 30, 1.5, 5.4, 0.3], ['زيت زيتون', 10, 88, 0, 0, 10.0]]],
    ['سناك بعد التدريب', '17:45', [['زبادي يوناني', 200, 146, 20.0, 7.8, 4.0], ['تمر', 50, 140, 1.2, 37.5, 0.2], ['لوز', 30, 174, 6.4, 6.5, 15.0]]],
    ['العشاء', '20:30', [['بيض مسلوق', 100, 155, 12.6, 1.1, 10.6], ['خبز بلدي', 80, 213, 7.0, 44.0, 1.0], ['خيار وطماطم', 150, 27, 1.2, 5.6, 0.3]]]
  ];
  const TOKENS = ['primary', 'primary-hover', 'primary-active', 'on-primary', 'secondary', 'on-secondary', 'accent', 'bg', 'surface', 'surface-elevated', 'surface-muted', 'border', 'border-strong', 'text', 'text-secondary', 'text-muted', 'link', 'focus', 'success', 'success-bg', 'warning', 'warning-bg', 'danger', 'danger-bg', 'info', 'info-bg', 'data-protein', 'data-carbs', 'data-fat'];
  const DIRN = { a: 'A — طبيعي احترافي «زيتون وحجر»', b: 'B — عصري حيوي «نعناع وتيل»', c: 'C — دافئ إنساني «تين وزعفران»' };

  const q = new URLSearchParams(location.search), $ = (s, r = document) => r.querySelector(s), root = document.documentElement;
  const S = { dir: q.get('dir') || 'a', mode: q.get('mode') || 'light', font: q.get('font') || 'plex', weight: +q.get('w') || 400, digits: q.get('digits') || 'latn', view: q.get('view') || 'preview', phr: q.get('phr') || 'all', sz: {} };
  SIZES.forEach(([k, , d]) => { S.sz[k] = +q.get('fs-' + k) || d; });
  const FN = () => FONTS.find((x) => x.id === S.font) || FONTS[0];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nf = (n, d = 0) => new Intl.NumberFormat(S.digits === 'arab' ? 'ar-EG' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: n >= 10000 }).format(n);
  const pct = (n, d = 1) => new Intl.NumberFormat(S.digits === 'arab' ? 'ar-EG' : 'en-US', { style: 'percent', minimumFractionDigits: d, maximumFractionDigits: d }).format(n / 100);
  const nu = (n, u, d = 0) => `<bdi class="num" dir="${S.digits === 'arab' ? 'rtl' : 'ltr'}">${nf(n, d)}${u ? ' ' + u : ''}</bdi>`;

  // ---------- الحالة → الصفحة
  function apply() {
    root.dataset.dir = S.dir; root.dataset.mode = S.mode; root.style.setProperty('--font', `'${FN().f}'`); root.style.setProperty('--fw-sample', S.weight);
    SIZES.forEach(([k]) => root.style.setProperty('--fs-' + k, S.sz[k] + 'px'));
    document.querySelectorAll('[data-set]').forEach((b) => { const on = String(S[b.dataset.set]) === b.dataset.v; b.setAttribute(b.dataset.set === 'view' ? 'aria-current' : 'aria-checked', b.dataset.set === 'view' ? (on ? 'page' : 'false') : String(on)); });
    const p = new URLSearchParams({ dir: S.dir, mode: S.mode, font: S.font, w: S.weight, digits: S.digits, view: S.view }); if (S.phr !== 'all') p.set('phr', S.phr);
    SIZES.forEach(([k, , d]) => { if (S.sz[k] !== d) p.set('fs-' + k, S.sz[k]); }); history.replaceState(null, '', '?' + p);
  }
  function ctrls() {
    $('#font').innerHTML = FONTS.map((x) => `<option value="${x.id}" ${x.id === S.font ? 'selected' : ''} style="font-family:'${x.f}'">${x.f}</option>`).join('');
    const w = FN().w; if (!w.includes(S.weight)) S.weight = 400;
    $('#weight').innerHTML = [300, 400, 500, 600, 700].map((x) => `<option value="${x}" ${x === S.weight ? 'selected' : ''} ${w.includes(x) ? '' : 'disabled'}>${x}${w.includes(x) ? '' : ' (غير متاح)'}</option>`).join('');
    $('#sizes').innerHTML = SIZES.map(([k, l, , a, b]) => `<label for="fs-${k}">${l}</label><input id="fs-${k}" type="number" step="0.5" min="10" max="48" value="${S.sz[k]}" data-fs="${k}"><small>البداية ${a}–${b} px</small>`).join('');
  }

  // ---------- معاينة المنتج
  function totals() { const t = [0, 0, 0, 0, 0]; MEALS.forEach((m) => m[2].forEach((r) => r.slice(1).forEach((v, i) => { t[i] += v; }))); return t; }
  function mealsTable(compact) {
    const head = `<thead><tr><th>الصنف</th><th class="n">الكمية</th><th class="n">السعرات</th><th class="n">بروتين</th><th class="n">كربوهيدرات</th><th class="n">دهون</th></tr></thead>`;
    const rows = (compact ? MEALS.slice(1, 2) : MEALS).map(([n, t, items]) => { const s = [0, 0, 0, 0]; items.forEach((r) => { s[0] += r[2]; s[1] += r[3]; s[2] += r[4]; s[3] += r[5]; });
      return `<tr class="meal"><td>${n} <span class="u num">${S.digits === 'arab' ? t.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : t}</span></td><td class="n"></td><td class="n">${nu(s[0], 'kcal')}</td><td class="n">${nu(s[1], 'g', 1)}</td><td class="n">${nu(s[2], 'g', 1)}</td><td class="n">${nu(s[3], 'g', 1)}</td></tr>`
        + items.map((r) => `<tr class="food"><td>${esc(r[0])}</td><td class="n">${nu(r[1], 'g')}</td><td class="n">${nu(r[2])}</td><td class="n">${nf(r[3], 1)}</td><td class="n">${nf(r[4], 1)}</td><td class="n">${nf(r[5], 1)}</td></tr>`).join(''); }).join('');
    const T = totals();
    return `<div class="tbl-wrap"><table class="data">${head}<tbody>${rows}</tbody>${compact ? '' : `<tfoot><tr class="tot"><td>مجموع السعرات اليومية</td><td class="n">${nu(T[0], 'g')}</td><td class="n">${nu(T[1], 'kcal')}</td><td class="n">${nu(T[2], 'g', 1)}</td><td class="n">${nu(T[3], 'g', 1)}</td><td class="n">${nu(T[4], 'g', 1)}</td></tr></tfoot>`}</table></div>`;
  }
  function macros() {
    const M = [['p', 'البروتين', 145, 4], ['c', 'الكربوهيدرات', 230, 4], ['f', 'الدهون', 65, 9]], kc = 2150;
    return `<div class="macros">${M.map(([k, n, g, e]) => `<div class="mac ${k}"><span class="k"><i aria-hidden="true"></i>${n}</span><span>${nu(g, 'g')} <span class="lbl">· ${pct(g * e / kc * 100, 0)}</span></span><div class="bar" role="img" aria-label="${n} ${Math.round(g * e / kc * 100)}% من الطاقة"><span style="width:${(g * e / kc * 100).toFixed(1)}%"></span></div></div>`).join('')}</div>`;
  }
  function kcalCard() { const got = totals()[1]; return `<div class="card elev metric"><span class="lbl">الاحتياجات اليومية من الطاقة</span><b>${nf(2150)} <small>kcal</small></b><div class="bar" role="img" aria-label="المحقق ${got} من 2150"><span style="width:${Math.min(100, got / 2150 * 100).toFixed(1)}%"></span></div><span class="lbl">المخطّط اليوم ${nu(got, 'kcal')} — الباقي ${nu(2150 - got, 'kcal')}</span></div>`; }
  function preview() {
    return `<p class="note">بيانات تجريبية ثابتة. لا شيء هنا يُحفظ أو يتصل بالنظام.</p><div class="app">
      <nav class="side" aria-label="التنقل التجريبي"><div class="brand">زنها Pro</div><a href="#" data-noop><i></i>اليوم</a><a href="#" data-noop aria-current="page"><i></i>العملاء</a><a href="#" data-noop><i></i>توليد الخطة</a><a href="#" data-noop><i></i>بنك الوجبات</a><div class="sep"></div><a href="#" data-noop><i></i>المواعيد</a><a href="#" data-noop><i></i>الإعدادات</a></nav>
      <div class="page">
        <div class="ph"><div><h1>البرنامج الغذائي اليومي</h1><p>إدارة العملاء والمتابعات — منى عبد الرحمن، المتابعة الثالثة</p></div><button type="button" class="save" data-st="saved" id="save"><i></i><span>تم الحفظ قبل دقيقة</span></button></div>
        <div class="cards">
          <div class="card"><div class="client"><span class="av">م</span><div><b>منى عبد الرحمن</b><div class="lbl">أنثى · ${nf(34)} سنة · خسارة دهون تدريجية</div></div></div>
            <div class="kv"><div><span class="lbl">الوزن</span><b>${nu(72.5, 'kg', 1)}</b></div><div><span class="lbl">الطول</span><b>${nu(165, 'cm')}</b></div><div><span class="lbl">نسبة الدهون</span><b class="num">${pct(18.5)}</b></div></div></div>
          ${kcalCard()}
          <div class="card"><h3>البروتين والكربوهيدرات والدهون</h3>${macros()}</div>
        </div>
        <section><h2>الوجبات والكميات</h2>${mealsTable(false)}</section>
        <div class="row2">
          <section class="card"><h2>إضافة وجبة جديدة إلى البرنامج</h2>
            <div class="form">
              <div class="fld"><label for="f1">اسم الوجبة</label><input id="f1" value="سناك بعد التدريب"></div>
              <div class="fld"><label for="f2">نوع الوجبة</label><select id="f2"><option>سناك</option><option>وجبة رئيسية</option><option>قبل التدريب</option></select></div>
              <div class="fld"><label for="f3">الموعد</label><input id="f3" type="time" value="17:45"></div>
              <div class="fld"><label for="f4">الصنف</label><input id="f4" placeholder="ابحث عن صنف…"></div>
              <div class="fld"><label for="f5">الكمية الموصى بها لكل وجبة</label><div class="inu"><input id="f5" inputmode="decimal" value="${nf(150)}"><span>g</span></div></div>
              <div class="fld err"><label for="f6">السعرات المستهدفة</label><div class="inu"><input id="f6" value="${nf(-40)}" aria-invalid="true" aria-describedby="f6h"><span>kcal</span></div><span class="hint" id="f6h">اكتب رقماً أكبر من صفر.</span></div>
            </div>
            <div class="act"><button type="button" class="btn primary">إضافة الوجبة</button><button type="button" class="btn ghost">إلغاء</button><button type="button" class="btn secondary">حفظ كقالب</button><button type="button" class="btn danger" data-open-dlg>حذف وجبة العشاء…</button><button type="button" class="btn primary" disabled>إرسال للعميل</button></div>
          </section>
          <section class="msgs" aria-label="رسائل الحالة"><h2>رسائل الحالة</h2>
            <div class="msg ok" role="status"><span class="ic" aria-hidden="true">✓</span><div><b>حُفظ البرنامج.</b> <span>آخر تعديل: الغداء، صدر دجاج ${nu(180, 'g')}.</span></div></div>
            <div class="msg warn"><span class="ic" aria-hidden="true">!</span><div><b>البروتين أقل من الهدف.</b> <span>في العشاء ${nu(20.8, 'g', 1)} فقط من ${nu(35, 'g')}؛ أضف صنفاً بروتينياً.</span></div></div>
            <div class="msg err" role="alert"><span class="ic" aria-hidden="true">×</span><div><b>تعذّر الحفظ.</b> <span>انقطع الاتصال. تعديلاتك محفوظة على الجهاز؛ <a class="lnk" href="#" data-noop>أعد المحاولة</a>.</span></div></div>
            <div class="msg info"><span class="ic" aria-hidden="true">i</span><div><b>معلومة.</b> <span>الكمية الموصى بها محسوبة من هدف الوجبة (${pct(25, 0)} من اليوم).</span></div></div>
          </section>
        </div>
      </div></div>`;
  }

  // ---------- مقارنة الخطوط (مع قياسات حقيقية من المتصفح)
  const MEAS = {};
  function measure(f) {
    if (MEAS[f.id]) return MEAS[f.id];
    const box = document.createElement('div'); box.style.cssText = 'position:absolute;visibility:hidden;inset-inline-start:-9999px;top:0;white-space:nowrap'; document.body.appendChild(box);
    const w = (txt, fam, extra = '') => { const s = document.createElement('span'); s.style.cssText = `font-family:${fam};font-size:40px;font-weight:400;${extra}`; s.textContent = txt; box.appendChild(s); const x = s.getBoundingClientRect().width; s.remove(); return x; };
    const fam = `'${f.f}'`, digits = (set, ex) => [...set].map((d) => w(d, fam, ex)), spread = (a) => Math.max(...a) - Math.min(...a);
    const own = (txt) => Math.abs(w(txt, fam + ',monospace') - w(txt, fam + ',serif')) < 0.5;
    const c = document.createElement('canvas').getContext('2d'); c.font = `400 100px ${fam}`;
    const m = (ch) => c.measureText(ch);
    const r = {
      spLatin: +spread(digits('0123456789', 'font-variant-numeric:tabular-nums')).toFixed(2), spLatinP: +spread(digits('0123456789', 'font-variant-numeric:proportional-nums')).toFixed(2),
      spArab: +spread(digits('٠١٢٣٤٥٦٧٨٩', 'font-variant-numeric:tabular-nums')).toFixed(2),
      latinOwn: own('kcal Protein kg cm g'), arabDigitsOwn: own('٠١٢٣٤٥٦٧٨٩٫٪'),
      alef: Math.round(m('ا').actualBoundingBoxAscent), yehDesc: Math.round(m('ي').actualBoundingBoxDescent), xh: Math.round(m('x').actualBoundingBoxAscent),
      width16: Math.round(w('البروتين والكربوهيدرات والدهون', fam, 'font-size:16px'))
    };
    r.tnumLatin = r.spLatin < 0.05; r.tnumArab = r.spArab < 0.05; box.remove(); MEAS[f.id] = r; window.LAB_MEASURE = MEAS; return r;
  }
  function fonts() {
    const ph = S.phr === 'all' ? PHR : [PHR[+S.phr]], f = FN();
    const rows = FONTS.map((x) => { const r = measure(x);
      return `<tr class="${x.id === S.font ? 'on' : ''}" style="font-family:'${x.f}'"><td class="fn"><b>${x.f}</b><small>${x.vf ? 'متغيّر (Variable)' : 'ملف لكل وزن'} · الأوزان: ${x.w.join('، ')}</small><small>واجهة 300–700: ${x.kb} KB في ${x.files} ملفات${x.inProd ? ' · مستعمل حالياً في زنها' : ''}</small>
        <span class="chip ${r.tnumLatin ? 'ok' : 'bad'}">أرقام 123 جدولية ${r.tnumLatin ? '✓' : '✗'}</span><span class="chip ${r.tnumArab ? 'ok' : 'bad'}">أرقام ١٢٣ جدولية ${r.tnumArab ? '✓' : '✗'}</span><span class="chip ${r.latinOwn ? 'ok' : 'bad'}">حروف kcal ${r.latinOwn ? 'من الخط' : 'من خط بديل'}</span>
        <button type="button" class="btn ghost" data-pick="${x.id}" style="min-height:32px;padding:4px 10px;font-size:12px">${x.id === S.font ? 'المختار' : 'اختر للمعاينة'}</button></td>
        <td class="smp" style="font-size:var(--fs-body)">${ph.map((t) => `<p>${t}</p>`).join('')}</td>
        <td class="dg"><span class="ltr">0123456789</span><span>٠١٢٣٤٥٦٧٨٩</span><span class="ltr" style="font-size:14px">2150 kcal · 145 g Protein · 230 g Carbs · 65 g Fat · 72.5 kg · 18.5%</span><span style="font-size:14px">${['٢١٥٠ kcal', '١٤٥ g', '٧٢٫٥ kg', '١٨٫٥٪'].map((t) => `<bdi>${t}</bdi>`).join(' · ')}</span></td></tr>`; }).join('');
    const ladder = [12, 14, 16, 20, 24, 32].map((s) => `<div><small>${s} px</small><span style="font-size:${s}px;font-weight:var(--fw-sample);line-height:${s >= 24 ? 1.35 : 1.6}">${PHR[3]} — <span class="num ltr">2150 kcal</span></span></div>`).join('');
    const wl = [300, 400, 500, 600, 700].map((w) => `<div><small>${w}</small>${f.w.includes(w) ? `<span style="font-weight:${w};font-size:20px">${PHR[0]} <span class="num ltr">145 g</span></span>` : `<span class="na">غير متاح في ${f.f} — المتصفح يستبدله بأقرب وزن</span>`}</div>`).join('');
    const nums = [2150, 145, 230, 65, 72.5, 18.5, 1234.5, 980];
    const numT = (cls, dg) => `<table class="${cls}"><tbody>${nums.map((n) => `<tr><td class="v">${new Intl.NumberFormat(dg === 'arab' ? 'ar-EG' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false }).format(n)}</td></tr>`).join('')}</tbody></table>`;
    const meas = `<div class="scroll-x"><table class="meas"><thead><tr><th>الخط</th><th>ارتفاع الألف</th><th>نزول الياء</th><th>x اللاتيني</th><th>عرض «البروتين والكربوهيدرات والدهون» @16px</th><th>تفاوت عرض 0–9 جدولية</th><th>تفاوت ٠–٩ جدولية</th><th>تحميل الأوزان 300–700</th></tr></thead><tbody>${FONTS.map((x) => { const r = measure(x); return `<tr><td>${x.f}</td><td class="n">${r.alef}</td><td class="n">${r.yehDesc}</td><td class="n">${r.xh}</td><td class="n">${r.width16} px</td><td class="n">${r.spLatin}</td><td class="n">${r.spArab}</td><td class="n">${x.kb} KB</td></tr>`; }).join('')}</tbody></table></div><p class="note">القياسات بوحدة px عند حجم 100px (أعمدة الارتفاع)؛ والتفاوت = الفرق بين أعرض وأضيق رقم عند 40px (صفر = أعمدة تصطف)، مأخوذة من المتصفح الآن. عرض أقل = سطر أكثف (حروف أكثر في السطر).</p>`;
    return `<div class="fx"><div class="fx-tools"><label>العبارة<select id="phr"><option value="all">كل العبارات السبع</option>${PHR.map((t, i) => `<option value="${i}" ${String(i) === S.phr ? 'selected' : ''}>${t}</option>`).join('')}</select></label><p class="note" style="margin:0">الحجم من «الأحجام ← النص» (${S.sz.body}px)، والوزن من «وزن العينات» (${S.weight}). اضغط «اختر للمعاينة» لتطبيق خط على كل المختبر.</p></div>
      <table class="fcmp"><thead><tr><th>الخط</th><th>النص</th><th>الأرقام والوحدات</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="ladders"><section class="card"><h2>${f.f}: الأحجام</h2><div class="ladder">${ladder}</div></section><section class="card"><h2>${f.f}: الأوزان</h2><div class="ladder">${wl}</div></section></div>
      <section class="card"><h2>${f.f}: اصطفاف أعمدة الأرقام</h2><p class="note">العمودان «جدولية» يجب أن تصطف خاناتهما رأسياً. «تناسبية» للمقارنة.</p><div class="numgrid" style="font-family:'${f.f}'">
        <div><h3>123 جدولية</h3>${numT('tn', 'latn')}</div><div><h3>١٢٣ جدولية</h3>${numT('tn', 'arab')}</div><div><h3>123 تناسبية</h3>${numT('pn', 'latn')}</div></div></section>
      <section class="card"><h2>قياسات الخطوط الستة</h2>${meas}</section></div>`;
  }

  // ---------- لوحة الألوان
  const L = (hex) => { const v = hex.replace('#', '').match(/../g).map((x) => { const c = parseInt(x, 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const CR = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const PAIR = { 'on-primary': 'primary', 'on-secondary': 'secondary', 'primary-hover': 'on-primary', 'primary-active': 'on-primary', bg: 'text', surface: 'text', 'surface-elevated': 'text', 'surface-muted': 'text-muted', border: 'surface', 'success-bg': 'success', 'warning-bg': 'warning', 'danger-bg': 'danger', 'info-bg': 'info' };
  const tok = (el, t) => getComputedStyle(el).getPropertyValue(t).trim();
  function colors() {
    const sec = (mode) => `<section data-dir="${S.dir}" data-mode="${mode}" data-pal="${mode}"><h2>${DIRN[S.dir]} — ${mode === 'light' ? 'فاتح' : 'داكن'}</h2><h3>الدرجات الأولية</h3><div class="scale" data-scale="p"></div><div class="scale" data-scale="n"></div><h3>Semantic Tokens <small class="lbl">(النسبة مقابل اللون الذي يُستعمل معه)</small></h3><div class="sw">${TOKENS.map((t) => `<div data-tok="${t}"><i style="background:var(--c-${t})"></i><span><b>${t}</b><br><code></code></span></div>`).join('')}</div></section>`;
    return `<p class="note">كل لون في المختبر يأتي من هذه المتغيرات. تقرير التباين الكامل: design-lab/color/contrast-report.md (٢٨٢/٢٨٢ تحقق WCAG AA).</p><div class="pal">${sec('light')}${sec('dark')}</div>`;
  }
  function fillColors() {
    document.querySelectorAll('[data-pal]').forEach((s) => {
      const surf = tok(s, '--c-surface');
      s.querySelectorAll('[data-tok]').forEach((d) => { const h = tok(s, '--c-' + d.dataset.tok); const pr = PAIR[d.dataset.tok] || 'surface'; d.querySelector('code').textContent = `${h}  ${CR(h, tok(s, '--c-' + pr)).toFixed(2)}:1 ↔ ${pr}`; });
      ['p', 'n'].forEach((k) => { const st = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]; s.querySelector(`[data-scale="${k}"]`).innerHTML = st.map((x) => { const h = tok(s, `--${k}-${x}`); return `<i style="background:var(--${k}-${x});color:var(--c-${CR(h, tok(s, '--c-text')) > CR(h, tok(s, '--c-surface')) ? 'text' : 'surface'})">${k === 'p' ? 'P' : 'N'}${x}</i>`; }).join(''); });
    });
  }

  // ---------- الاتجاهات الستة
  function grid() {
    return `<div class="six">${['light', 'dark'].flatMap((m) => ['a', 'b', 'c'].map((d) => `<section class="mini" data-dir="${d}" data-mode="${m}" aria-label="${DIRN[d]} ${m}"><span class="tag">${DIRN[d]} · ${m === 'light' ? 'فاتح' : 'داكن'}</span><h1>البرنامج الغذائي اليومي</h1>${kcalCard()}<div class="card">${macros()}</div>${mealsTable(true)}<div class="act" style="margin:0"><button type="button" class="btn primary">إضافة وجبة</button><button type="button" class="btn ghost">إلغاء</button></div><div class="msg ok"><span class="ic">✓</span><div><b>حُفظ البرنامج.</b></div></div><div class="msg err"><span class="ic">×</span><div><b>تعذّر الحفظ.</b> <span>أعد المحاولة.</span></div></div></section>`)).join('')}</div>`;
  }

  async function render() {
    apply(); ctrls();
    if (S.view === 'fonts') { try { await document.fonts.ready; await Promise.all(FONTS.map((x) => document.fonts.load(`400 40px '${x.f}'`, 'اب123٠'))); } catch (e) { /* يكمل بلا قياس دقيق */ } }
    $('#lab').innerHTML = S.view === 'fonts' ? fonts() : S.view === 'colors' ? colors() : S.view === 'grid' ? grid() : preview();
    if (S.view === 'colors') fillColors();
    document.body.dataset.ready = '1';
  }

  // ---------- الأحداث
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-set]'); if (b) { S[b.dataset.set] = b.dataset.v; render(); return; }
    const p = e.target.closest('[data-pick]'); if (p) { S.font = p.dataset.pick; render(); return; }
    if (e.target.closest('[data-noop]')) { e.preventDefault(); return; }
    if (e.target.closest('[data-open-dlg]')) { $('#dlg').showModal(); return; }
    const d = e.target.closest('[data-dlg]'); if (d) { $('#dlg').close(); return; }
    const sv = e.target.closest('#save'); if (sv) { const n = { saved: ['saving', 'جارٍ الحفظ…'], saving: ['error', 'تعذّر الحفظ — أعد المحاولة'], error: ['saved', 'تم الحفظ قبل دقيقة'] }[sv.dataset.st]; sv.dataset.st = n[0]; sv.querySelector('span').textContent = n[1]; }
  });
  document.addEventListener('change', (e) => {
    const t = e.target; if (t.id === 'font') { S.font = t.value; render(); } else if (t.id === 'weight') { S.weight = +t.value; render(); } else if (t.id === 'phr') { S.phr = t.value; render(); }
    else if (t.dataset.fs) { const v = Math.min(48, Math.max(10, +t.value || 0)); S.sz[t.dataset.fs] = v; apply(); if (S.view === 'fonts') render(); }
  });
  window.LAB = { S, render, FONTS };
  render();
})();
