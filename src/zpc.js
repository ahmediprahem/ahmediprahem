// ================= 3.10 كروت الباقات (شكل واحد في «اشتراكي» وفي صفحة الاشتراكات العامة جنب تسجيل الدخول)
// بيرسم بس: الأسعار والحدود والمزايا جاية من كتالوج الإدارة زي ما هي، ومفيش أي رقم أو ميزة بتتكتب هنا
(function () {
  var CN = { EGP: 'ج.م', SAR: 'ر.س', USD: '$' }, LIM = [['clients', 'عميل نشط'], ['ai', 'طلب ذكي في الشهر'], ['coffeeHours', 'ساعة «نيوترشن كوفي»'], ['seats', 'أخصائي']];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(v) { return Number(v || 0).toLocaleString('en-US'); }
  function durT(m) { return m === 1 ? 'شهر' : m === 12 ? 'سنة' : m + ' شهور'; }
  function price(p, m) { var v = p.price ? p.price[m] : null; return v == null ? null : +v; }
  var CK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  function save(C, d) { var b = (C.plans || []).filter(function (p) { return price(p, 1) != null; })[0]; if (!b || d <= 1 || price(b, d) == null) return 0; return Math.round((1 - price(b, d) / (price(b, 1) * d)) * 100); }
  // اختيار المدة: زرار واحد بأجزاء، وعلى كل مدة «وفّر ٪» من الكتالوج نفسه
  function durBar(C, m, attr) {
    var ds = (C.durations || [12, 6, 3, 1]).slice().sort(function (a, b) { return a - b; });
    return '<div class="zpc-seg" role="group" aria-label="مدة الاشتراك">' + ds.map(function (d) { var on = d === m, sv = save(C, d);
      return '<button type="button" class="sec zpc-sb' + (on ? ' on' : '') + '" ' + attr + ' data-v="' + d + '" aria-pressed="' + on + '">' + durT(d) + (sv > 0 ? '<small>وفّر ' + sv + '٪</small>' : '') + '</button>'; }).join('') + '</div>';
  }
  function curBar(C, attr) {
    var cs = C.curs || []; if (cs.length < 2) return '';
    return '<div class="zpc-cur" role="group" aria-label="العملة">' + cs.map(function (c) { var on = c === C.cur; return '<button type="button" class="sec zpc-cb' + (on ? ' on' : '') + '" ' + attr + ' data-v="' + c + '" aria-pressed="' + on + '">' + esc(CN[c] || c) + '</button>'; }).join('') + '</div>';
  }
  // كارت باقة: الاسم والوصف، السعر في الشهر كبير والإجمالي تحته، الحدود والمزايا بعلامة صح، والزرار تحت
  function card(p, C, m, act) {
    var cn = CN[C.cur] || C.cur, pr = price(p, m), free = p.buy !== false && (!p.price || !Object.keys(p.price).length), ask = p.buy === false && (!p.price || !Object.keys(p.price).length);
    var pz;
    if (free) pz = '<div class="zpc-p"><b>مجاني</b></div>';
    else if (ask) pz = '<div class="zpc-p"><b class="sm">بالتواصل</b></div>';
    else if (pr == null) pz = '<div class="zpc-p"><span class="zpc-na">مش متاحة لمدة ' + durT(m) + '</span></div>';
    else { var mo = m > 1 ? Math.round(pr / m) : pr, ws = p.was && p.was[m] != null ? +p.was[m] : 0, wm = ws ? (m > 1 ? Math.round(ws / m) : ws) : 0;      // 3.10 العرض الخاص: القديم مشطوب
      pz = (wm > mo ? '<div class="zpc-was"><s aria-label="السعر قبل العرض ' + n(wm) + ' ' + esc(cn) + ' في الشهر">' + n(wm) + ' ' + esc(cn) + '</s><em>خصم ' + (C.offer ? C.offer.pct : Math.round((1 - pr / ws) * 100)) + '٪</em></div>' : '')
        + '<div class="zpc-p"><b>' + n(mo) + '</b><span>' + esc(cn) + ' / شهر</span></div>'
        + '<div class="zpc-tot">' + (m > 1 ? 'الإجمالي ' + n(pr) + ' ' + esc(cn) + ' كل ' + durT(m) + (ws > pr ? ' بدل ' + n(ws) : '') : (ws > pr ? 'أول شهر بالخصم' : 'بيتجدد كل شهر')) + '</div>'; }
    var L = p.limits || {}, li = LIM.filter(function (x) { return x[0] !== 'coffeeHours' || L.coffeeHours !== 0; }).map(function (x) { var v = L[x[0]]; return '<li>' + CK + '<span><b>' + (v == null ? 'بلا حد' : n(v)) + '</b> ' + x[1] + '</span></li>'; }).join('');
    var pts = (p.points || []).map(function (t) { return '<li>' + CK + '<span>' + esc(t) + '</span></li>'; }).join('');
    return '<article class="zpc-c' + (p.highlight ? ' hi' : '') + '" data-plan="' + esc(p.id) + '">' + (p.badge ? '<span class="zpc-bg">' + esc(p.badge) + '</span>' : '')
      + '<h4>' + esc(p.name) + '</h4>' + (p.tagline ? '<p class="zpc-tg">' + esc(p.tagline) + '</p>' : '') + pz
      + (act || '') + '<ul class="zpc-l">' + li + pts + '</ul>' + (p.support ? '<p class="zpc-sp">الدعم: ' + esc(p.support) + '</p>' : '') + '</article>';
  }
  var css = ''
    + 'html:not(#zpq):not(#zpr) .zpw{--zn:#16324A;--zt:#0E7F72;--zg:#12A88E;--zm:#4FE3A4;--zmu:#6B7C8B;--zbd:rgba(22,50,74,.12);color:var(--zn)}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 14px;margin:6px 0 22px}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-seg,html:not(#zpq):not(#zpr) .zpw .zpc-cur{display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:999px;background:rgba(22,50,74,.06)}'
    + 'html:not(#zpq):not(#zpr) .zpw button.zpc-sb,html:not(#zpq):not(#zpr) .zpw button.zpc-cb{all:unset;box-sizing:border-box!important;display:inline-flex!important;align-items:center!important;gap:6px!important;min-height:40px!important;padding:0 16px!important;border-radius:999px!important;font:inherit!important;font-size:14px!important;font-weight:600!important;color:var(--zmu)!important;cursor:pointer!important;transition:background .15s,color .15s!important}'
    + 'html:not(#zpq):not(#zpr) .zpw button.zpc-sb small{font-size:11.5px!important;font-weight:700!important;color:var(--zg)!important;background:rgba(18,168,142,.12)!important;padding:2px 7px!important;border-radius:999px!important}'
    + 'html:not(#zpq):not(#zpr) .zpw button.zpc-sb.on,html:not(#zpq):not(#zpr) .zpw button.zpc-cb.on{background:#fff!important;color:var(--zn)!important;box-shadow:0 2px 8px rgba(22,50,74,.12)!important}'
    + 'html:not(#zpq):not(#zpr) .zpw button.zpc-sb:focus-visible,html:not(#zpq):not(#zpr) .zpw button.zpc-cb:focus-visible{outline:2px solid var(--zg)!important;outline-offset:2px!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;align-items:stretch}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c{position:relative;display:flex;flex-direction:column;gap:6px;background:#fff;border:1px solid var(--zbd);border-radius:22px;padding:26px 22px 22px;box-shadow:0 10px 30px rgba(22,50,74,.06);text-align:start}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c.hi{background:var(--zn)!important;color:#fff!important;border-color:var(--zn)!important;box-shadow:0 22px 50px rgba(22,50,74,.28)!important}'
    + '@media (min-width:900px){html:not(#zpq):not(#zpr) .zpw .zpc-c.hi{transform:translateY(-10px)!important}}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-bg{position:absolute!important;top:-13px!important;inset-inline-start:22px!important;background:var(--zm)!important;color:#0B3B33!important;font-size:12px!important;font-weight:800!important;padding:5px 12px!important;border-radius:999px!important;box-shadow:0 6px 14px rgba(79,227,164,.35)!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c h4{margin:0!important;font-size:19px!important;font-weight:800!important;color:inherit!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-tg{margin:0!important;font-size:13.5px!important;line-height:1.6!important;color:var(--zmu)!important;min-height:2.6em!important}.zpw .zpc-c.hi .zpc-tg{color:rgba(255,255,255,.72)!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-p{display:flex;align-items:baseline;gap:6px;margin-top:10px}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-p b{font-size:40px!important;line-height:1!important;font-weight:800!important;font-variant-numeric:tabular-nums!important;letter-spacing:-.5px!important}.zpw .zpc-p b.sm{font-size:28px!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-p span{font-size:14px!important;color:var(--zmu)!important}.zpw .zpc-c.hi .zpc-p span{color:rgba(255,255,255,.7)!important}.zpw .zpc-na{font-size:14px;color:var(--zmu)}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-tot{font-size:12.5px!important;color:var(--zmu)!important;min-height:1.5em!important}.zpw .zpc-c.hi .zpc-tot{color:rgba(255,255,255,.65)!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c .zpc-bt{all:unset;box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;min-height:48px!important;margin:16px 0 6px!important;border-radius:14px!important;background:var(--zt)!important;color:#fff!important;font:inherit!important;font-weight:700!important;font-size:15px!important;cursor:pointer!important;text-align:center!important;text-decoration:none!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c .zpc-bt:hover{filter:brightness(1.06)!important}.zpw .zpc-c .zpc-bt:focus-visible{outline:2px solid var(--zm)!important;outline-offset:3px!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c .zpc-bt.ghost{background:transparent!important;color:var(--zt)!important;box-shadow:inset 0 0 0 1.5px var(--zt)!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c.hi .zpc-bt{background:var(--zm)!important;color:#0B3B33!important}.zpw .zpc-c.hi .zpc-bt.ghost{background:transparent!important;color:var(--zm)!important;box-shadow:inset 0 0 0 1.5px var(--zm)!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c .zpc-bt[disabled]{opacity:.55!important;cursor:not-allowed!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-l{list-style:none!important;margin:8px 0 0!important;padding:16px 0 0!important;border-top:1px solid var(--zbd)!important;display:grid!important;gap:10px!important;font-size:14px!important;line-height:1.5!important}.zpw .zpc-c.hi .zpc-l{border-color:rgba(255,255,255,.14)!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-l li{display:flex!important;gap:10px!important;align-items:flex-start!important}.zpw .zpc-l b{font-variant-numeric:tabular-nums!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-l svg{flex:none!important;width:20px!important;height:20px!important;padding:3px!important;box-sizing:border-box!important;border-radius:50%!important;background:rgba(18,168,142,.14)!important;fill:none!important;stroke:var(--zg)!important;stroke-width:3!important;stroke-linecap:round!important;stroke-linejoin:round!important;margin-top:1px!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c.hi .zpc-l svg{background:rgba(79,227,164,.2)!important;stroke:var(--zm)!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-sp{margin:12px 0 0;font-size:12.5px;color:var(--zmu)}.zpw .zpc-c.hi .zpc-sp{color:rgba(255,255,255,.65)!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-trust{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 22px;margin:22px 0 0;font-size:13px;color:var(--zmu)}.zpw .zpc-trust span{display:inline-flex;align-items:center;gap:6px}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-trust svg{width:16px;height:16px;fill:none;stroke:var(--zg);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c b,html:not(#zpq):not(#zpr) .zpw .zpc-c h4,html:not(#zpq):not(#zpr) .zpw .zpc-c span:not(.zpc-bg){color:inherit!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-p span,html:not(#zpq):not(#zpr) .zpw .zpc-na{color:var(--zmu)!important}html:not(#zpq):not(#zpr) .zpw .zpc-c.hi .zpc-p span{color:rgba(255,255,255,.7)!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-ct{text-align:center;margin:12px 0 0;font-size:13.5px;color:var(--zmu)}html:not(#zpq):not(#zpr) .zpw .zpc-ct a{display:inline-flex!important;align-items:center;min-height:40px;padding:0 4px;color:var(--zt)!important;font-weight:700;text-decoration:underline;text-underline-offset:3px}'
    + '@media (max-width:600px){html:not(#zpq):not(#zpr) .zpw .zpc-seg{display:grid;grid-template-columns:1fr 1fr;width:100%;border-radius:22px}html:not(#zpq):not(#zpr) .zpw button.zpc-sb{justify-content:center;min-height:46px}}'
    + '@media (max-width:600px){html:not(#zpq):not(#zpr) .zpw .zpc-g{grid-template-columns:1fr;gap:22px}.zpw .zpc-p b{font-size:36px!important}.zpw button.zpc-sb{padding:0 12px!important}}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-was{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:14px}html:not(#zpq):not(#zpr) .zpw .zpc-was s{color:var(--zmu)!important;text-decoration-thickness:1.5px}html:not(#zpq):not(#zpr) .zpw .zpc-was em{font-style:normal;font-size:12px;font-weight:800;color:#B4232A!important;background:#FDECEC;padding:2px 8px;border-radius:999px}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-c.hi .zpc-was s{color:rgba(255,255,255,.6)!important}html:not(#zpq):not(#zpr) .zpw .zpc-c.hi .zpc-was em{background:#FFE4E4;color:#9B1C22!important}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-was + .zpc-p{margin-top:2px}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-of{display:flex;align-items:center;gap:14px;margin:0 0 18px;padding:14px 18px;border-radius:18px;background:linear-gradient(90deg,#0E7F72,#16324A);color:#fff!important;box-shadow:0 12px 30px rgba(14,127,114,.25)}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-ofp{flex:none;display:grid;place-items:center;width:58px;height:58px;border-radius:16px;background:var(--zm);color:#0B3B33!important;font-weight:800;font-size:19px}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-oft{flex:1;display:grid;gap:2px;min-width:0}html:not(#zpq):not(#zpr) .zpw .zpc-oft b{font-size:17px;color:#fff!important}html:not(#zpq):not(#zpr) .zpw .zpc-oft span{font-size:13.5px;color:rgba(255,255,255,.82)!important}html:not(#zpq):not(#zpr) .zpw .zpc-oft small{font-size:12.5px;color:rgba(255,255,255,.7)}'
    + 'html:not(#zpq):not(#zpr) .zpw .zpc-ofl{flex:none;display:grid;text-align:center;font-weight:800;font-size:14px;color:#fff!important;background:rgba(255,255,255,.12);padding:8px 12px;border-radius:12px}html:not(#zpq):not(#zpr) .zpw .zpc-ofl small{font-weight:500;font-size:11.5px;color:rgba(255,255,255,.75)}'
    + '@media (max-width:600px){html:not(#zpq):not(#zpr) .zpw .zpc-of{flex-wrap:wrap;gap:10px}html:not(#zpq):not(#zpr) .zpw .zpc-ofl{flex-basis:100%;display:flex;justify-content:center;gap:8px}}'
    + '@media (prefers-reduced-motion:reduce){html:not(#zpq):not(#zpr) .zpw *{transition:none!important}}';
  // 3.10 شريط العرض الخاص فوق الباقات: اسمه وجملته والخصم والمدة الباقية، من الخادم زي ما هو
  function offer(C) {
    var o = C && C.offer; if (!o || !o.pct) return '';
    var left = Math.max(0, o.to - Math.floor(Date.now() / 1000)), d = Math.floor(left / 86400), h = Math.ceil((left % 86400) / 3600);
    var lt = d >= 1 ? (d === 1 ? 'باقي يوم' : d === 2 ? 'باقي يومين' : 'باقي ' + d + (d <= 10 ? ' أيام' : ' يوم')) : 'باقي ' + Math.max(1, h) + ' ساعة';
    var end = new Date(o.to * 1000), dt = end.getDate() + '/' + (end.getMonth() + 1);
    var sc = (o.plans || []).length || (o.durs || []).length ? '<small>على ' + ((o.durs || []).length ? 'مدة ' + o.durs.map(durT).join(' و') : 'باقات مختارة') + '</small>' : '';
    return '<div class="zpc-of" role="note"><span class="zpc-ofp">' + o.pct + '٪</span><div class="zpc-oft"><b>' + esc(o.name) + '</b><span>' + esc(o.text || 'خصم لفترة محدودة') + ' · خصم ' + o.pct + '٪ ' + sc + '</span></div><span class="zpc-ofl">' + lt + '<small>لحد ' + dt + '</small></span></div>';
  }
  function trust(C) {
    var t = [];
    if (C.trialDays) t.push('أي حساب جديد بيبدأ بتجربة ' + C.trialDays + ' يوم');
    t.push('سعر اشتراكك ثابت لحد ما يخلص'); if (C.vatIncluded) t.push('الأسعار شاملة الضريبة');
    return '<div class="zpc-trust">' + t.map(function (x) { return '<span>' + CK + esc(x) + '</span>'; }).join('') + '</div>';
  }
  if (!document.getElementById('zpccss')) { var st = document.createElement('style'); st.id = 'zpccss'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
  var MAIL = 'zenhapro@gmail.com';      // بريد التواصل (طلب المالك)
  function contact() { return '<p class="zpc-ct">عندك سؤال عن الباقات؟ راسلنا على <a href="mailto:' + MAIL + '?subject=' + encodeURIComponent('سؤال عن باقات زنها Pro') + '" dir="ltr">' + MAIL + '</a></p>'; }
  window.ZPC = { offer: offer, contact: contact, MAIL: MAIL, card: card, durBar: durBar, curBar: curBar, trust: trust, price: price, durT: durT, n: n, esc: esc, CN: CN };
})();
