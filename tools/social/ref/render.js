// زنها — محرك رسم قوالب السوشيال (نماذج HTML ترسم إطارًا واحدًا)
var PAL = {
  zenha:   { bg: '#F5FAF9', ink: '#16324A', a1: '#12A88E', a2: '#4FE3A4', on1: '#fff', soft: '#E3F4EE', hl: 'rgba(79,227,164,.45)', card: '#fff' },
  navy:    { bg: '#14243A', ink: '#F4F8FB', a1: '#4FE3A4', a2: '#FFC861', on1: '#0E2A24', soft: 'rgba(255,255,255,.10)', hl: 'rgba(79,227,164,.45)', card: '#1E3350' },
  cream:   { bg: '#F6EEDF', ink: '#2B2118', a1: '#C8553D', a2: '#E9A23B', on1: '#fff', soft: '#EADFCB', hl: 'rgba(233,162,59,.45)', card: '#FFFBF3' },
  tomato:  { bg: '#E4483A', ink: '#FFF6EC', a1: '#FFD166', a2: '#2B2118', on1: '#2B2118', soft: 'rgba(255,255,255,.16)', hl: 'rgba(255,209,102,.6)', card: '#FFF6EC', ci: '#2B2118' },
  butter:  { bg: '#FFE07A', ink: '#1E2A22', a1: '#1F7A4D', a2: '#E4483A', on1: '#fff', soft: 'rgba(30,42,34,.08)', hl: 'rgba(255,255,255,.7)', card: '#FFF8DA' },
  olive:   { bg: '#2F4A2C', ink: '#F7F1E1', a1: '#CDE77F', a2: '#F2B04A', on1: '#20331E', soft: 'rgba(255,255,255,.10)', hl: 'rgba(205,231,127,.45)', card: '#3B5A37' },
  sky:     { bg: '#DCEFFB', ink: '#12324F', a1: '#1F6FD1', a2: '#FF8A5B', on1: '#fff', soft: '#C4E3F7', hl: 'rgba(255,138,91,.4)', card: '#fff' },
  lilac:   { bg: '#ECE6FA', ink: '#2A1F4A', a1: '#6B4FD8', a2: '#FFB4A2', on1: '#fff', soft: '#DDD3F6', hl: 'rgba(255,180,162,.6)', card: '#fff' },
  blush:   { bg: '#FBE3DC', ink: '#3A1F1A', a1: '#D2493F', a2: '#2E7D5B', on1: '#fff', soft: '#F6CFC3', hl: 'rgba(210,73,63,.25)', card: '#FFF7F4' },
  charcoal:{ bg: '#1D1C1A', ink: '#F5F1EA', a1: '#FF7A3D', a2: '#FFD166', on1: '#1D1C1A', soft: 'rgba(255,255,255,.08)', hl: 'rgba(255,122,61,.5)', card: '#2A2825' },
  mint:    { bg: '#DDF7EC', ink: '#0F3B33', a1: '#0E7F72', a2: '#FF8A5B', on1: '#fff', soft: '#C2EEDC', hl: 'rgba(255,138,91,.35)', card: '#fff' },
  sand:    { bg: '#EFE3CF', ink: '#3B2A1A', a1: '#7A4A2A', a2: '#2F9F86', on1: '#fff', soft: '#E3D3B8', hl: 'rgba(47,159,134,.3)', card: '#FBF5EA' }
};
var FONTS = { alex: ["'Alexandria'", 800], lalezar: ["'Lalezar'", 400], kufi: ["'Reem Kufi'", 700], naskh: ["'Naskh'", 700], amiri: ["'Amiri'", 700], messiri: ["'El Messiri'", 700], marhey: ["'Marhey'", 700] };
var CLINIC = { name: 'د. سارة أحمد', clinic: 'عيادة نبض للتغذية', handle: 'zenha.pro/nabd', ini: 'س' };
var LONG = { name: 'د. عبد الرحمن مصطفى الشناوي', clinic: 'مركز الشفاء للتغذية العلاجية وعلاج السمنة والنحافة', handle: 'zenha.pro/elshefa-nutrition', ini: 'ع' };

var TEX = {
  linen: function (c) { return 'background:' + c + ';background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.025) 0 2px,transparent 2px 5px),repeating-linear-gradient(90deg,rgba(0,0,0,.02) 0 2px,transparent 2px 6px)'; },
  wood: function () { return 'background:#b07a4c;background-image:repeating-linear-gradient(93deg,rgba(80,40,10,.18) 0 3px,transparent 3px 22px,rgba(255,220,180,.10) 22px 26px,transparent 26px 60px),linear-gradient(180deg,#b98352,#a46d3f)'; },
  marble: function () { return 'background:#f1eee9;background-image:radial-gradient(ellipse at 20% 30%,rgba(160,150,140,.18),transparent 40%),radial-gradient(ellipse at 80% 70%,rgba(160,150,140,.14),transparent 45%),repeating-linear-gradient(125deg,transparent 0 80px,rgba(150,140,130,.10) 80px 82px,transparent 82px 190px)'; },
  tile: function (c) { return 'background:' + c + ';background-image:linear-gradient(rgba(255,255,255,.18) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.18) 2px,transparent 2px);background-size:135px 135px'; }
};

function vis(d, mt) { if (!d.vis) return ''; return '<div style="display:flex;justify-content:' + (d.visJ || 'center') + ';align-items:flex-end;gap:' + (d.visG || 30) + 'px;margin-top:' + (mt || 40) + 'px">' + d.vis.map(function (v) { return '<div style="transform:rotate(' + (v[2] || 0) + 'deg)">' + (v[0].indexOf('icon:') === 0 ? svgIcon(v[0].slice(5), Math.round(v[1] * 1.25), v[3] || 'var(--a1)') : svgItem(v[0], Math.round(v[1] * 1.3))) + '</div>'; }).join('') + '</div>'; }
function esc(s) { return s == null ? '' : String(s); }
function brandHTML(o, pos, cl) {
  var c = o.cl || CLINIC; pos = pos || 'bottom:56px;right:76px;left:76px';
  return '<div class="brand" style="' + pos + ';' + (o.brandColor ? 'color:' + o.brandColor : '') + '"><div class="lg">' + c.ini + '</div><div style="min-width:0"><div class="nm">' + c.name + '</div><div class="cl">' + c.clinic + '</div></div>' + (o.noHandle ? '' : '<div class="hd">' + c.handle + '</div>') + '</div>';
}
function pager(o) { return o.page ? '<div class="pager" style="' + (o.pagerStyle || '') + '">' + o.page + '</div>' : ''; }
function swipe(o, bottom) { return o.swipe ? '<div class="swipe" style="bottom:' + (bottom || 160) + 'px">' + o.swipe + ' <i>←</i></div>' : ''; }
function place(items) { // [[name,x,y,size,rot]]
  return items.map(function (it) { return '<div class="abs" style="left:' + it[1] + 'px;top:' + it[2] + 'px;transform:rotate(' + (it[4] || 0) + 'deg)">' + (it[0].indexOf('icon:') === 0 ? svgIcon(it[0].slice(5), it[3], it[5] || 'currentColor') : svgItem(it[0], it[3])) + '</div>'; }).join('');
}

var A = {};
// 1) غلاف فوتوغرافي/مشهد من أعلى + لوحة عنوان
A.photo = function (d, o) {
  var H = o.H, panelTop = d.panel === 'top';
  var s = '<div class="abs grain" style="inset:0;' + (TEX[d.tex || 'linen'])(d.texc || '#efe6d8') + '"></div>';
  s += place(d.items || [['mealPlate', 240, 120, 600]]);
  var ph = d.panelH || 580;
  s += '<div class="abs" style="left:0;right:0;' + (panelTop ? 'top:0' : 'bottom:0') + ';height:' + ph + 'px;background:var(--bg);padding:' + (panelTop ? '86px' : '60px') + ' var(--pad) 0;' + (panelTop ? 'border-radius:0 0 56px 56px' : 'border-radius:56px 56px 0 0') + '">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 90) + 'px;margin-top:22px">' + d.title + '</div>';
  if (d.sub) s += '<p style="font-size:40px;margin-top:14px;opacity:.85">' + d.sub + '</p>';
  s += '</div>';
  s += brandHTML(o, panelTop ? 'bottom:48px;right:60px;left:60px;background:var(--bg);padding:16px 24px;border-radius:999px' : 'bottom:52px;right:76px;left:76px');
  return s + pager(o) + swipe(o, panelTop ? 170 : ph - 80);
};
// 2) ملصق طباعي كبير
A.poster = function (d, o) {
  var s = '';
  if (d.band) s += '<div class="abs" style="left:-80px;right:-80px;top:' + d.band + 'px;height:300px;background:var(--a1);transform:rotate(-4deg)"></div>';
  s += '<div class="abs" style="top:' + (d.top || 150) + 'px;right:var(--pad);left:var(--pad)">';
  if (d.kicker) s += '<div style="font:700 34px Plex;opacity:.8;margin-bottom:20px">' + d.kicker + '</div>';
  s += '<div class="h" style="font-size:' + (d.ts || 150) + 'px;line-height:1.08">' + d.title + '</div>';
  if (d.sub) s += '<p style="font-size:38px;margin-top:36px;max-width:820px">' + d.sub + '</p>';
  s += vis(d) + '</div>';
  if (d.items) s += place(d.items);
  if (d.foot) s += '<div class="abs" style="bottom:190px;right:var(--pad);left:var(--pad);font:700 32px Plex;border-top:3px solid currentColor;padding-top:22px;opacity:.9">' + d.foot + '</div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 3) مقارنة بعمودين
A.compare = function (d, o) {
  var s = '<div class="abs" style="top:' + (o.page ? 130 : 90) + 'px;right:var(--pad);left:var(--pad)">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 92) + 'px;margin-top:20px">' + d.title + '</div></div>';
  var top = d.colTop || 470;
  [0, 1].forEach(function (i) {
    var c = d.cols[i], right = i === 0;
    s += '<div class="abs" style="top:' + top + 'px;' + (right ? 'right' : 'left') + ':var(--pad);width:440px;bottom:' + (d.colBottom || 300) + 'px;border-radius:40px;background:' + (i ? 'var(--a1)' : 'var(--card)') + ';color:' + (i ? 'var(--on1)' : 'var(--ci)') + ';padding:40px 36px;box-shadow:0 20px 50px rgba(0,0,0,.08)">';
    if (c.ill) s += '<div style="display:flex;justify-content:center;margin:-10px 0 6px">' + svgItem(c.ill, 210) + '</div>';
    s += '<div class="h" style="font-size:50px;text-align:center">' + c.h + '</div>';
    (c.rows || []).forEach(function (r) { s += '<div style="display:flex;justify-content:space-between;gap:12px;font-size:35px;padding:16px 0;border-bottom:2px solid ' + (i ? 'rgba(255,255,255,.25)' : 'var(--soft)') + '"><span style="opacity:.8">' + r[0] + '</span><b class="num" style="font-size:36px">' + r[1] + '</b></div>'; });
    if (c.note) s += '<p style="font-size:31px;margin-top:16px">' + c.note + '</p>';
    s += '</div>';
  });
  if (d.vs !== false) s += '<div class="abs num" style="top:' + (top + 60) + 'px;left:50%;transform:translateX(-50%);width:96px;height:96px;border-radius:50%;background:var(--a2);color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:34px;z-index:3;box-shadow:0 0 0 10px var(--bg)">' + (d.vs || 'ولا') + '</div>';
  if (d.verdict) s += '<div class="abs" style="bottom:' + (o.H > 1400 ? 330 : 180) + 'px;right:var(--pad);left:var(--pad);font:600 30px Plex;text-align:center;opacity:.85">' + d.verdict + '</div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 4) وصفة من أعلى
A.recipe = function (d, o) {
  var s = '<div class="abs" style="left:-260px;top:' + (d.plateTop || 300) + 'px">' + svgItem(d.ill || 'ful', 820) + '</div>';
  s += '<div class="abs" style="top:' + (o.page ? 130 : 96) + 'px;right:var(--pad);left:var(--pad)">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 84) + 'px;margin-top:20px">' + d.title + '</div>';
  if (d.chips) s += '<div style="display:flex;gap:12px;margin-top:22px;flex-wrap:wrap">' + d.chips.map(function (c) { return '<span class="chip">' + c + '</span>'; }).join('') + '</div>';
  s += '</div>';
  s += '<div class="abs" style="right:var(--pad);top:' + (d.listTop || 560) + 'px;width:470px">';
  s += '<div style="font:700 36px Alexandria;color:var(--a1);margin-bottom:10px">' + (d.listH || 'المكونات') + '</div>';
  (d.list || []).forEach(function (r) { s += '<div style="display:flex;justify-content:space-between;font-size:35px;padding:14px 0;border-bottom:3px dashed var(--soft)"><span>' + r[0] + '</span><b class="num" style="font-size:34px">' + (r[1] || '') + '</b></div>'; });
  if (d.note) s += '<p style="font-size:28px;margin-top:18px;opacity:.75">' + d.note + '</p>';
  s += '</div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 5) قائمة تحقق على ورقة
A.checklist = function (d, o) {
  var s = '<div class="abs" style="top:' + (d.top || 80) + 'px;right:var(--pad);left:var(--pad)">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 76) + 'px;margin-top:18px">' + d.title + '</div></div>';
  if (d.ill) s += '<div class="abs" style="left:30px;top:' + (d.illTop || 40) + 'px;transform:rotate(12deg)">' + svgItem(d.ill, d.illS || 260) + '</div>';
  s += '<div class="abs" style="top:' + (d.cardTop || 390) + 'px;right:var(--pad);left:var(--pad);bottom:' + (d.cardBottom || 190) + 'px;background:var(--card);color:' + (d.cardInk || 'var(--ci)') + ';border-radius:36px;padding:40px 48px;box-shadow:0 24px 60px rgba(0,0,0,.10);background-image:repeating-linear-gradient(180deg,transparent 0 75px,rgba(0,0,0,.05) 75px 77px)">';
  (d.items || []).forEach(function (it, i) {
    var done = d.done ? d.done.indexOf(i) > -1 : true;
    s += '<div style="display:flex;align-items:center;gap:24px;font-size:' + (d.is || 42) + 'px;font-weight:500;padding:' + (d.ip || 18) + 'px 0"><span style="flex:none;width:62px;height:62px;border-radius:16px;border:4px solid var(--a1);background:' + (done ? 'var(--a1)' : 'transparent') + ';display:flex;align-items:center;justify-content:center">' + (done ? svgIcon('check', 40, '#fff') : '') + '</span><span>' + it + '</span></div>';
  });
  s += '</div>';
  return s + brandHTML(o, 'bottom:52px;right:76px;left:76px') + pager(o) + swipe(o, 110);
};
// 6) سؤال وجواب
A.qa = function (d, o) {
  var s = '<div class="abs" style="top:' + (o.page ? 150 : 110) + 'px;right:var(--pad);left:var(--pad);bottom:' + (o.H > 1400 ? 420 : 190) + 'px;display:flex;flex-direction:column;justify-content:center">';
  s += '<div style="display:inline-block;background:var(--a1);color:var(--on1);border-radius:46px 46px 8px 46px;padding:36px 46px;max-width:900px"><div style="font:700 28px Plex;opacity:.85;margin-bottom:8px">' + (d.from || 'سؤال من متابِعة') + '</div><div class="h" style="font-size:' + (d.ts || 64) + 'px">' + d.q + '</div></div>';
  if (d.ans) s += '<div style="margin-top:56px;display:flex;gap:30px"><div class="num" style="flex:none;width:96px;height:96px;border-radius:50%;background:var(--a2);color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:40px">ج</div><div><div class="h" style="font-size:58px">' + d.aH + '</div><p style="font-size:38px;margin-top:14px">' + d.ans + '</p></div></div>';
  s += vis(d) + '</div>';
  if (d.items) s += place(d.items);
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 7) شرح مشروح على صورة (ملصق عبوة)
A.annot = function (d, o) {
  var s = '<div class="abs" style="top:' + (o.page ? 130 : 90) + 'px;right:var(--pad);left:var(--pad)">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 70) + 'px;margin-top:18px">' + d.title + '</div></div>';
  var L = d.label || {};
  s += '<div class="abs" style="top:' + (d.lt || 430) + 'px;left:300px;width:480px;background:#fff;color:#111;border:5px solid #111;padding:20px 26px;font-family:Plex;box-shadow:0 30px 60px rgba(0,0,0,.18);transform:rotate(-2deg)">';
  s += '<div style="font:800 44px Alexandria;border-bottom:10px solid #111;padding-bottom:6px">حقائق غذائية</div>';
  s += '<div style="font-size:26px;padding:8px 0;border-bottom:2px solid #111">عدد الحصص في العبوة <b class="num" style="float:left">' + (L.servings || '٣') + '</b></div>';
  s += '<div style="font-size:30px;font-weight:700;padding:8px 0;border-bottom:8px solid #111;position:relative">حجم الحصة <b class="num" style="float:left">' + (L.size || '٣٠ جم') + '</b></div>';
  s += '<div style="font-size:26px;padding:6px 0">لكل حصة</div><div style="font:800 48px Alexandria;border-bottom:5px solid #111;padding-bottom:6px">السعرات <span style="float:left">' + (L.kcal || '١٥٠') + '</span></div>';
  (L.rows || [['الدهون', '٨ جم'], ['الصوديوم', '١٧٠ مجم'], ['الكربوهيدرات', '١٨ جم'], ['السكريات المضافة', '٢ جم'], ['البروتين', '٢ جم']]).forEach(function (r) { s += '<div style="font-size:25px;padding:6px 0;border-bottom:2px solid #111">' + r[0] + '<b class="num" style="float:left;font-size:24px">' + r[1] + '</b></div>'; });
  s += '<div style="font-size:17px;margin-top:8px;opacity:.6">ملصق توضيحي — ليس منتجًا حقيقيًا</div></div>';
  (d.notes || []).forEach(function (n) {
    s += '<div class="abs" style="top:' + n.y + 'px;' + (n.side === 'r' ? 'right:40px' : 'left:40px') + ';width:' + (n.w || 250) + 'px;font-size:28px;font-weight:700;line-height:1.4;background:var(--a2);color:var(--ink);padding:14px 20px;border-radius:20px;z-index:3">' + n.t + '</div>';
    if (n.line) s += '<svg class="abs" style="left:0;top:0;z-index:2" width="1080" height="' + o.H + '"><path d="' + n.line + '" stroke="var(--a2)" stroke-width="6" fill="none" stroke-dasharray="2 12" stroke-linecap="round"/></svg>';
  });
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 8) تسلسل خطوات
A.steps = function (d, o) {
  var s = '<div class="abs" style="top:' + (o.page ? 140 : 90) + 'px;right:var(--pad);left:var(--pad);bottom:' + (o.H > 1400 ? 420 : 190) + 'px;display:flex;flex-direction:column;justify-content:center">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 72) + 'px;margin-top:18px">' + d.title + '</div>';
  s += '<div style="margin-top:' + (d.gap || 50) + 'px;position:relative"><div class="abs" style="right:52px;top:30px;bottom:60px;width:6px;background:var(--soft);border-radius:3px"></div>';
  (d.steps || []).forEach(function (st, i) {
    s += '<div style="display:flex;gap:34px;align-items:flex-start;margin-bottom:' + (d.sg || 44) + 'px;position:relative"><div class="num" style="flex:none;width:110px;height:110px;border-radius:50%;background:' + (i === d.hi ? 'var(--a2)' : 'var(--a1)') + ';color:' + (i === d.hi ? 'var(--ink)' : 'var(--on1)') + ';display:flex;align-items:center;justify-content:center;font-size:50px;box-shadow:0 0 0 10px var(--bg)">' + (st.n || '١٢٣٤٥٦٧'[i]) + '</div><div style="padding-top:8px"><div class="h" style="font-size:' + (d.hs || 54) + 'px">' + st.h + '</div>' + (st.p ? '<p style="font-size:36px;opacity:.85;margin-top:4px">' + st.p + '</p>' : '') + '</div></div>';
  });
  s += '</div>' + vis(d, 0) + '</div>';
  if (d.items) s += place(d.items);
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 9) اقتباس تحريري
A.quote = function (d, o) {
  var s = '<div class="abs" style="top:' + (d.top || 120) + 'px;right:var(--pad);font:400 380px Amiri;line-height:.8;color:var(--a1);opacity:.9">”</div>';
  s += '<div class="abs" style="top:' + ((d.top || 120) + 250) + 'px;right:var(--pad);left:var(--pad)"><div style="font-family:' + (d.qf || "'Amiri'") + ';font-weight:700;font-size:' + (d.ts || 68) + 'px;line-height:1.55">' + d.q + '</div>';
  s += '<div style="display:flex;align-items:center;gap:22px;margin-top:46px"><div style="width:90px;height:90px;border-radius:50%;background:var(--soft);display:flex;align-items:center;justify-content:center;font:800 34px Alexandria">' + (d.ini || 'م.ع') + '</div><div><div style="font:700 34px Alexandria">' + d.who + '</div><div style="font-size:26px;opacity:.75">' + (d.meta || '') + '</div></div></div>';
  s += '<div style="margin-top:34px;display:inline-flex;align-items:center;gap:12px;font-size:24px;padding:10px 22px;border-radius:999px;border:2px solid currentColor;opacity:.75">✓ منشور بموافقة موثّقة • التجارب بتختلف من شخص للتاني</div></div>';
  if (d.stars) s += '<div class="abs" style="top:' + ((d.top || 120) + 80) + 'px;left:var(--pad);display:flex;gap:8px">' + [1, 2, 3, 4, 5].map(function () { return svgIcon('star', 52, 'var(--a2)'); }).join('') + '</div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 10) بطاقة أرقام
A.stats = function (d, o) {
  var s = '<div class="abs" style="top:' + (o.page ? 140 : 96) + 'px;right:var(--pad);left:var(--pad);bottom:' + (o.H > 1400 ? 420 : 190) + 'px;display:flex;flex-direction:column;justify-content:center">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 72) + 'px;margin-top:18px">' + d.title + '</div>';
  s += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:50px">';
  (d.stats || []).forEach(function (st, i) {
    var big = i === 0 && d.firstBig;
    s += '<div style="' + (big ? 'grid-column:1/-1;' : '') + 'background:' + (big ? 'var(--a1)' : 'var(--card)') + ';color:' + (big ? 'var(--on1)' : 'var(--ci)') + ';border-radius:36px;padding:34px 38px;box-shadow:0 16px 40px rgba(0,0,0,.07)"><div class="num" style="font-size:' + (big ? 130 : 92) + 'px;line-height:1.1">' + st[0] + '</div><div style="font-size:30px;margin-top:6px;opacity:.85">' + st[1] + '</div></div>';
  });
  s += '</div>';
  if (d.note) s += '<p style="font-size:24px;margin-top:26px;opacity:.7">' + d.note + '</p>';
  s += '</div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 11) خرافة أم حقيقة
A.myth = function (d, o) {
  var mid = d.mid || Math.round(o.H * .46);
  var s = '<div class="abs" style="left:0;right:0;top:0;height:' + mid + 'px;background:var(--soft)"></div>';
  s += '<div class="abs" style="top:' + (o.page ? 150 : 100) + 'px;right:var(--pad);left:var(--pad)"><span class="kick" style="background:var(--a2);color:var(--ink)">' + (d.k1 || 'بيقولوا') + '</span><div class="h" style="font-size:' + (d.ts || 72) + 'px;margin-top:24px;text-decoration:line-through;text-decoration-thickness:6px;text-decoration-color:var(--a2)">' + d.myth + '</div></div>';
  s += '<div class="abs num" style="top:' + (mid - 90) + 'px;left:90px;width:200px;height:200px;border-radius:50%;border:7px solid var(--a2);color:var(--a2);display:flex;align-items:center;justify-content:center;font-size:44px;transform:rotate(-14deg);background:var(--bg)">' + (d.stamp || 'خرافة') + '</div>';
  s += '<div class="abs" style="top:' + (mid + 70) + 'px;right:var(--pad);left:var(--pad)"><span class="kick">' + (d.k2 || 'الحقيقة') + '</span><div class="h" style="font-size:' + (d.fs || 72) + 'px;margin-top:22px">' + d.fact + '</div>' + (d.p ? '<p style="font-size:38px;margin-top:16px;opacity:.85">' + d.p + '</p>' : '') + '</div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 12) شبكة أفكار
A.grid = function (d, o) {
  var cols = d.cols || 2, s = '<div class="abs" style="top:' + (o.page ? 140 : 90) + 'px;right:var(--pad);left:var(--pad);bottom:' + (o.H > 1400 ? 420 : 190) + 'px;display:flex;flex-direction:column;justify-content:center">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 70) + 'px;margin-top:18px">' + d.title + '</div>';
  s += '<div style="display:grid;grid-template-columns:repeat(' + cols + ',1fr);gap:24px;margin-top:40px">';
  (d.cells || []).forEach(function (c) {
    s += '<div style="background:var(--card);color:var(--ci);border-radius:36px;padding:26px 20px 30px;text-align:center;box-shadow:0 14px 34px rgba(0,0,0,.07)">' + (c.ill ? '<div style="display:flex;justify-content:center">' + (c.ill.indexOf('icon:') === 0 ? svgIcon(c.ill.slice(5), d.cs || 170, 'var(--a1)') : svgItem(c.ill, d.cs || 220)) + '</div>' : '') + '<div class="h" style="font-size:' + (d.hs || 44) + 'px;margin-top:4px">' + c.h + '</div>' + (c.p ? '<p style="font-size:30px;opacity:.8">' + c.p + '</p>' : '') + '</div>';
  });
  s += '</div></div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 13) دليل الحصة بالإيد
A.hands = function (d, o) {
  var s = '<div class="abs" style="top:' + (o.page ? 140 : 90) + 'px;right:var(--pad);left:var(--pad)">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 72) + 'px;margin-top:18px">' + d.title + '</div>';
  (d.rows || []).forEach(function (r) {
    s += '<div style="display:flex;align-items:center;gap:30px;margin-top:30px;background:var(--card);border-radius:32px;padding:20px 30px"><div style="flex:none;width:150px;height:150px;border-radius:28px;background:var(--soft);display:flex;align-items:center;justify-content:center">' + svgIcon(r.icon, 120, 'var(--a1)') + '</div><div style="flex:1"><div class="h" style="font-size:44px">' + r.h + '</div><p style="font-size:29px;opacity:.8">' + r.p + '</p></div>' + (r.ill ? svgItem(r.ill, 150) : '') + '</div>';
  });
  s += (d.note ? '<p style="font-size:24px;margin-top:22px;opacity:.7">' + d.note + '</p>' : '') + '</div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 14) خدمة / أول زيارة
A.service = function (d, o) {
  var s = '<div class="abs" style="left:0;right:0;top:0;height:' + (d.headH || 520) + 'px;background:var(--a1);color:var(--on1);border-radius:0 0 70px 70px"></div>';
  s += '<div class="abs" style="top:' + (d.top || 100) + 'px;right:var(--pad);left:var(--pad);color:var(--on1)">';
  if (d.kicker) s += '<span class="kick ghost">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 80) + 'px;margin-top:22px">' + d.title + '</div>' + (d.sub ? '<p style="font-size:34px;margin-top:10px;opacity:.9">' + d.sub + '</p>' : '') + '</div>';
  s += '<div class="abs" style="top:' + ((d.headH || 520) - 90) + 'px;right:var(--pad);left:var(--pad);background:var(--card);color:var(--ci);border-radius:40px;padding:30px 44px;box-shadow:0 30px 70px rgba(0,0,0,.14)">';
  (d.rows || []).forEach(function (r, i) {
    s += '<div style="display:flex;gap:26px;align-items:center;padding:20px 0;' + (i ? 'border-top:2px solid var(--soft)' : '') + '"><div style="flex:none;width:84px;height:84px;border-radius:24px;background:var(--soft);display:flex;align-items:center;justify-content:center">' + svgIcon(r.icon, 62, 'var(--a1)') + '</div><div><div class="h" style="font-size:38px">' + r.h + '</div>' + (r.p ? '<p style="font-size:27px;opacity:.75;line-height:1.45">' + r.p + '</p>' : '') + '</div>' + (r.v ? '<b class="num" style="margin-right:auto;font-size:34px;color:var(--a1)">' + r.v + '</b>' : '') + '</div>';
  });
  s += '</div>';
  if (d.cta) s += '<div class="abs" style="bottom:' + (o.H > 1400 ? 360 : 180) + 'px;right:var(--pad);left:var(--pad);text-align:center;font:700 34px Plex">' + d.cta + '</div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 15) بدّل ده بده
A.swap = function (d, o) {
  var s = '<div class="abs" style="top:' + (o.page ? 140 : 90) + 'px;right:var(--pad);left:var(--pad);bottom:' + (o.H > 1400 ? 420 : 190) + 'px;display:flex;flex-direction:column;justify-content:center">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 72) + 'px;margin-top:18px">' + d.title + '</div>';
  s += '<div style="display:flex;justify-content:space-between;margin-top:36px;font:700 26px Plex;opacity:.7;padding:0 20px"><span>' + (d.h1 || 'بدل') + '</span><span>' + (d.h2 || 'جرّب') + '</span></div>';
  (d.rows || []).forEach(function (r) {
    s += '<div style="display:flex;align-items:center;gap:20px;margin-top:18px"><div style="flex:1;background:var(--soft);border-radius:28px;padding:22px 26px;font-size:32px;min-height:110px;display:flex;align-items:center;gap:14px">' + (r[2] ? svgItem(r[2], 80) : '') + r[0] + '</div><div class="num" style="flex:none;font-size:46px;color:var(--a1)">←</div><div style="flex:1;background:var(--a1);color:var(--on1);border-radius:28px;padding:22px 26px;font-size:32px;font-weight:700;min-height:110px;display:flex;align-items:center;gap:14px">' + (r[3] ? svgItem(r[3], 80) : '') + r[1] + '</div></div>';
  });
  s += (d.note ? '<p style="font-size:26px;margin-top:24px;opacity:.75">' + d.note + '</p>' : '') + '</div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 16) حصاد / ترتيب
A.recap = function (d, o) {
  var s = '<div class="abs" style="top:' + (o.page ? 140 : 90) + 'px;right:var(--pad);left:var(--pad);bottom:' + (o.H > 1400 ? 420 : 190) + 'px;display:flex;flex-direction:column;justify-content:center">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 76) + 'px;margin-top:18px">' + d.title + '</div>';
  (d.rows || []).forEach(function (r, i) {
    s += '<div style="display:flex;align-items:center;gap:26px;margin-top:22px;padding:18px 24px;border-radius:30px;background:' + (i === 0 ? 'var(--a1)' : 'var(--card)') + ';color:' + (i === 0 ? 'var(--on1)' : 'var(--ci)') + '"><div class="num" style="font-size:64px;width:70px;text-align:center;opacity:' + (i === 0 ? 1 : .5) + '">' + '١٢٣٤٥٦'[i] + '</div>' + (r[2] ? svgItem(r[2], 120) : '') + '<div style="flex:1"><div class="h" style="font-size:40px">' + r[0] + '</div><p style="font-size:26px;opacity:.8">' + r[1] + '</p></div></div>';
  });
  s += (d.note ? '<p style="font-size:24px;margin-top:20px;opacity:.7">' + d.note + '</p>' : '') + '</div>';
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 17) الطبق المتوازن
A.plateGuide = function (d, o) {
  var s = '<div class="abs" style="top:' + (o.page ? 140 : 90) + 'px;right:var(--pad);left:var(--pad)">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 72) + 'px;margin-top:18px">' + d.title + '</div></div>';
  s += '<div class="abs" style="top:' + (d.pt || 420) + 'px;left:110px">' + svgItem('platePortion', 640) + '</div>';
  (d.labels || []).forEach(function (l) { s += '<div class="abs" style="top:' + l.y + 'px;' + (l.r ? 'right:' + l.r : 'left:' + l.l) + 'px;max-width:330px;background:var(--card);border-radius:24px;padding:16px 22px;box-shadow:0 12px 30px rgba(0,0,0,.08)"><div class="h" style="font-size:36px;color:' + l.c + '">' + l.h + '</div><p style="font-size:26px">' + l.p + '</p></div>'; });
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// 18) إعلان مواعيد
A.announce = function (d, o) {
  var s = '<div class="abs" style="top:' + (d.top || 110) + 'px;right:var(--pad);left:var(--pad);bottom:' + (o.H > 1400 ? 420 : 190) + 'px;display:flex;flex-direction:column;justify-content:center">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 96) + 'px;margin-top:22px">' + d.title + '</div>' + (d.sub ? '<p style="font-size:34px;margin-top:12px">' + d.sub + '</p>' : '');
  s += '<div style="margin-top:46px;border-radius:40px;overflow:hidden;background:var(--card);color:var(--ci)">';
  (d.rows || []).forEach(function (r, i) { s += '<div style="display:flex;justify-content:space-between;align-items:center;padding:26px 40px;font-size:36px;' + (i ? 'border-top:2px solid var(--soft)' : '') + (r[2] ? ';background:var(--a2)' : '') + '"><b class="h" style="font-size:38px">' + r[0] + '</b><span class="num" style="font-size:36px;font-weight:600">' + r[1] + '</span></div>'; });
  s += '</div>' + (d.note ? '<p style="font-size:28px;margin-top:26px;opacity:.85">' + d.note + '</p>' : '') + '</div>';
  if (d.items) s += place(d.items);
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
// ستوري: سؤال مع مساحة فاضية لملصق المنصة
A.pollSpace = function (d, o) {
  var s = '<div class="abs" style="top:250px;right:var(--pad);left:var(--pad);text-align:center">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 92) + 'px;margin-top:30px">' + d.title + '</div>' + (d.sub ? '<p style="font-size:38px;margin-top:20px;opacity:.85">' + d.sub + '</p>' : '') + '</div>';
  if (d.pair) {
    s += '<div class="abs" style="top:' + (d.pairTop || 720) + 'px;left:0;right:0;display:flex;justify-content:center;gap:40px">' + d.pair.map(function (p) { return '<div style="text-align:center;width:420px">' + svgItem(p[1], 380) + '<div class="h" style="font-size:48px;margin-top:-6px">' + p[0] + '</div></div>'; }).join('') + '</div>';
  }
  if (d.guide) s += '<div class="abs" style="top:' + (d.gTop || 1230) + 'px;left:170px;right:170px;height:230px;border:4px dashed var(--a1);border-radius:40px;display:flex;align-items:center;justify-content:center;font:700 30px Plex;color:var(--a1);background:rgba(255,255,255,.35)">مكان ملصق التصويت — يظهر في المحرر فقط</div>';
  if (d.items) s += place(d.items);
  return s + brandHTML(o, 'bottom:330px;right:76px;left:76px;justify-content:center') ;
};
// ستوري: اختبار والإجابة بعدين
A.quizNext = function (d, o) {
  var s = '<div class="abs" style="top:250px;right:var(--pad);left:var(--pad)">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 84) + 'px;margin-top:30px">' + d.title + '</div>';
  (d.opts || []).forEach(function (op, i) { s += '<div style="display:flex;align-items:center;gap:26px;margin-top:30px;font-size:42px;font-weight:600;padding:26px 34px;border-radius:30px;background:var(--card);color:var(--ci)"><span class="num" style="flex:none;width:76px;height:76px;border-radius:50%;background:var(--soft);display:flex;align-items:center;justify-content:center;font-size:36px">' + 'أبجد'[i] + '</span>' + op + '</div>'; });
  s += '<div style="margin-top:50px;font:700 38px Plex;display:flex;align-items:center;gap:16px;color:var(--a1)">' + svgIcon('chat', 60, 'var(--a1)') + (d.foot || 'ردّ عليّا برقم إجابتك… والإجابة في الستوري الجاية') + '</div></div>';
  if (d.items) s += place(d.items);
  return s + brandHTML(o, 'bottom:330px;right:76px;left:76px');
};
// ستوري: نصيحة كبيرة
A.storyTip = function (d, o) {
  var s = '';
  if (d.items) s += place(d.items);
  s += '<div class="abs" style="top:' + (d.top || 260) + 'px;right:var(--pad);left:var(--pad)">';
  if (d.kicker) s += '<span class="kick">' + d.kicker + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 104) + 'px;margin-top:30px;line-height:1.15">' + d.title + '</div>' + (d.sub ? '<p style="font-size:40px;margin-top:30px;max-width:860px">' + d.sub + '</p>' : '') + '</div>';
  if (d.foot) s += '<div class="abs" style="bottom:' + (d.footB || 470) + 'px;right:var(--pad);left:var(--pad);font:700 36px Plex;padding:28px 34px;border-radius:30px;background:var(--soft)">' + d.foot + '</div>';
  return s + brandHTML(o, 'bottom:330px;right:76px;left:76px');
};
// غلاف ريلز: الكلام كله جوه منطقة القص الوسطى
A.reelCover = function (d, o) {
  var s = '<div class="abs grain" style="inset:0;' + (TEX[d.tex || 'linen'])(d.texc || '#efe6d8') + '"></div>' + place(d.items || []);
  s += '<div class="abs" style="top:' + (d.boxTop || 560) + 'px;right:90px;left:90px;background:' + (d.boxBg || 'var(--bg)') + ';border-radius:44px;padding:44px 50px;text-align:center;box-shadow:0 30px 70px rgba(0,0,0,.18)">';
  if (d.ep) s += '<span class="kick">' + d.ep + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 96) + 'px;margin-top:20px;line-height:1.15">' + d.title + '</div>' + (d.sub ? '<p style="font-size:36px;margin-top:14px;opacity:.85">' + d.sub + '</p>' : '') + '</div>';
  return s + brandHTML(o, 'bottom:330px;right:90px;left:90px;justify-content:center;background:var(--bg);padding:14px 26px;border-radius:999px;width:auto');
};
A.reelType = function (d, o) {
  var s = '<div class="abs" style="top:0;bottom:0;right:0;width:' + (d.stripe || 0) + 'px;background:var(--a1)"></div>' + place(d.items || []);
  s += '<div class="abs" style="top:' + (d.top || 500) + 'px;right:var(--pad);left:var(--pad);text-align:' + (d.align || 'right') + '">';
  if (d.big) s += '<div class="num" style="font-size:' + (d.bs || 340) + 'px;line-height:.95;color:var(--a1)">' + d.big + '</div>';
  if (d.ep) s += '<span class="kick">' + d.ep + '</span>';
  s += '<div class="h" style="font-size:' + (d.ts || 110) + 'px;margin-top:20px;line-height:1.12">' + d.title + '</div>' + (d.sub ? '<p style="font-size:38px;margin-top:20px;opacity:.85">' + d.sub + '</p>' : '') + '</div>';
  return s + brandHTML(o, 'bottom:330px;right:76px;left:76px');
};
// شرائح الكاروسيل
A.tip = function (d, o) {
  var s = '<div class="abs" style="top:130px;right:var(--pad);left:var(--pad);bottom:' + (o.H > 1400 ? 420 : 190) + 'px;display:flex;flex-direction:column;justify-content:center">';
  s += '<div class="num" style="font-size:' + (d.ns || 260) + 'px;line-height:.9;color:var(--a1)">' + (d.n || '') + '</div>';
  s += '<div class="h" style="font-size:' + (d.ts || 86) + 'px;margin-top:24px">' + d.title + '</div><p style="font-size:' + (d.ps || 42) + 'px;margin-top:24px;max-width:920px">' + (d.p || '') + '</p>';
  if (d.box) s += '<div style="margin-top:34px;padding:30px 36px;border-radius:32px;background:var(--soft);font-size:38px;font-weight:700">' + d.box + '</div>';
  s += vis(d) + '</div>';
  if (d.items) s += place(d.items);
  return s + brandHTML(o) + pager(o) + swipe(o, 200);
};
A.endSave = function (d, o) {
  var s = '<div class="abs" style="top:' + (d.top || 300) + 'px;right:var(--pad);left:var(--pad);text-align:center">';
  s += '<div style="display:flex;justify-content:center;gap:40px">' + (d.icons || ['save', 'share']).map(function (n) { return '<div style="width:210px;height:210px;border-radius:50%;background:var(--a1);display:flex;align-items:center;justify-content:center">' + svgIcon(n, 120, 'var(--on1)') + '</div>'; }).join('') + '</div>';
  s += '<div class="h" style="font-size:' + (d.ts || 100) + 'px;margin-top:60px">' + d.title + '</div>' + (d.sub ? '<p style="font-size:44px;margin-top:26px">' + d.sub + '</p>' : '');
  if (d.box) s += '<div style="margin:46px auto 0;max-width:820px;padding:30px 34px;border-radius:34px;background:var(--card);color:var(--ci);font-size:34px;font-weight:600">' + d.box + '</div>';
  s += vis(d) + '</div>';
  return s + brandHTML(o) + pager(o);
};
A.endBook = function (d, o) {
  var s = '<div class="abs" style="inset:0;background:var(--a1);color:var(--on1)"></div><div class="abs" style="top:' + (d.top || 200) + 'px;right:var(--pad);left:var(--pad);color:var(--on1)">';
  s += svgIcon('cal', 160, 'var(--on1)') + '<div class="h" style="font-size:' + (d.ts || 92) + 'px;margin-top:40px">' + d.title + '</div>' + (d.sub ? '<p style="font-size:38px;margin-top:22px">' + d.sub + '</p>' : '');
  s += '<div style="margin-top:50px;display:inline-flex;align-items:center;gap:18px;padding:26px 46px;border-radius:999px;background:var(--bg);color:var(--ink);font:700 40px Plex">' + (d.cta || 'احجز من الرابط في البايو') + '</div></div>';
  return s + brandHTML(Object.assign({}, o, { brandColor: 'var(--on1)' })) + pager(o);
};

function renderFrame(tpl, frame, opts) {
  opts = opts || {};
  var size = opts.size || tpl.size || [1080, 1350];
  var pal = PAL[frame.pal || tpl.pal] || PAL.zenha, f = FONTS[frame.font || tpl.font || 'alex'];
  var vars = '--bg:' + pal.bg + ';--ink:' + pal.ink + ';--a1:' + pal.a1 + ';--a2:' + pal.a2 + ';--on1:' + pal.on1 + ';--soft:' + pal.soft + ';--hl:' + pal.hl + ';--ci:' + (pal.ci || pal.ink) + ';--card:' + pal.card + ';--hf:' + f[0] + ',Alexandria,sans-serif;--hw:' + f[1];
  var o = { W: size[0], H: size[1], page: opts.page, swipe: opts.swipe, cl: opts.cl, noHandle: frame.noHandle };
  var html = (A[frame.a] || A.poster)(frame, o);
  return '<div class="fr" style="width:' + size[0] + 'px;height:' + size[1] + 'px;' + vars + '">' + html + '</div>';
}
