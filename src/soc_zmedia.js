// ================= 2.56 «مكتبة زنها»: مكتبة الوسائط اللي أرسلها المالك داخل المحرر
// ٥٨ صورة (رسوم توضيحية مولّدة بالذكاء الاصطناعي، منها ٤ أغلفة)، ١٣٠ أيقونة (Lucide — ISC)، ٤٠ شكل أصلي. بحث عربي بالاسم والوسوم والمجموعة (بنفس تطبيع ومرادفات المكتبة).
// الصور على /social/media/photos/ وبتتحمّل عند الظهور بس؛ لما تتختار بتتحفظ نسخة جوه التصميم ومعاها معرّفها (asset)، والأيقونات والأشكال SVG بلون يتغيّر.
var SOCZ = { tab: 'zp', grp: '', q: '' }, SOCZ_TABS = [['zp', 'صور'], ['zi', 'أيقونات'], ['zs', 'أشكال']];
function socZUrl(f) { return SOC.url().replace(/[^/]*$/, '') + 'media/' + f; }
function socZHit(e, terms) { if (!terms.length) return true; var hay = ' ' + socNorm([e[1], e[2]].concat(e[3]).join(' ')) + ' '; return terms.some(function (t) { return hay.indexOf(' ' + t) > -1 || hay.indexOf(' ال' + t) > -1 || hay.indexOf(' بال' + t) > -1; }); }      // بداية كلمة بس: «مية» مش هتطلع «طعمية»
function socZList() { var terms = socTerms(SOCZ.q); return SOC_ZMEDIA[SOCZ.tab].filter(function (e) { return (!SOCZ.grp || e[2] === SOCZ.grp) && socZHit(e, terms); }); }
function sedZGrid() { var P = socPalOf(ED.d), L = socZList(), cov = SOCZ.tab === 'zp';
  if (!L.length) return '<p class="sedhint" id="sedzempty">مفيش نتايج لـ«' + esc(SOCZ.q) + '». جرّب كلمة تانية أو «الكل».</p>';
  return '<div class="sedgridel' + (cov ? ' ph' : SOCZ.tab === 'zi' ? ' ic' : '') + '" id="sedzgrid">' + L.map(function (e) { var cv = cov && e[2] === 'صور أغلفة';
    return '<button type="button" data-a="sedZAdd" data-v="' + SOCZ.tab + '|' + e[0] + '" aria-label="' + esc(e[1]) + '" title="' + esc(e[1]) + (cov ? ' (' + SOC.ar(e[5]) + '×' + SOC.ar(e[6]) + ')' : '') + '"' + (cv ? ' class="cov"' : '') + '>'
      + (cov ? '<img alt="" data-phsrc="' + esc(socZUrl(e[4])) + '">' + (cv ? '<em>غلاف</em>' : '') : '<img alt="" src="' + SOC.svgSrc('x:z-' + e[0], P) + '" loading="lazy">') + '</button>'; }).join('') + '</div>'; }
function sedPanelZ() { var grps = []; SOC_ZMEDIA[SOCZ.tab].forEach(function (e) { if (grps.indexOf(e[2]) < 0) grps.push(e[2]); });
  return '<div class="sedf"><label class="sedsrch"><input type="search" id="sedzq" value="' + esc(SOCZ.q) + '" placeholder="ابحث: مية، لانش بوكس، رمضان…" aria-label="ابحث في مكتبة زنها"></label>'
    + '<div class="sedchips" role="tablist" aria-label="نوع العنصر">' + SOCZ_TABS.map(function (t) { var on = SOCZ.tab === t[0]; return '<button type="button" role="tab" class="sedchip' + (on ? ' on' : '') + '" aria-selected="' + on + '" data-a="sedZTab" data-v="' + t[0] + '">' + t[1] + ' <small>' + SOC.ar(SOC_ZMEDIA[t[0]].length) + '</small></button>'; }).join('') + '</div>'
    + '<div class="sedchips" role="group" aria-label="المجموعة"><button type="button" class="sedchip' + (!SOCZ.grp ? ' on' : '') + '" aria-pressed="' + !SOCZ.grp + '" data-a="sedZGrp" data-v="">الكل</button>' + grps.map(function (g) { var on = SOCZ.grp === g; return '<button type="button" class="sedchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-a="sedZGrp" data-v="' + esc(g) + '">' + esc(g) + '</button>'; }).join('') + '</div></div>'
    + '<div class="sedf" id="sedzres">' + sedZGrid() + '</div>'
    + '<p class="sedhint">' + (SOCZ.tab === 'zp' ? 'الصور رسوم توضيحية مولّدة، ماتمثّلش عميل ولا نتيجة علاج ولا حصة مقاسة.' : SOCZ.tab === 'zi' ? 'الأيقونات من Lucide برخصة ISC. غيّر لونها من «الألوان».' : 'أشكال زنها الأصلية. غيّر لونها من «الألوان».') + '</p>'; }
function sedZRefresh() { var r = $('#sedzres'); if (!r) return; r.innerHTML = sedZGrid(); socPhLoadThumbs(); }
Object.assign(A, {
  sedZTab: function (v) { SOCZ.tab = v; SOCZ.grp = ''; sedPanel(); },
  sedZGrp: function (v) { SOCZ.grp = v; sedPanel(); },
  sedZAdd: function (v) { var p = v.split('|'), e = SOC_ZMEDIA[p[0]].filter(function (x) { return x[0] === p[1]; })[0]; if (!e) return;
    if (p[0] !== 'zp') { var sz = sedXSize(e[4], 300); sedCenterAdd({ k: 'svg', svg: 'x:z-' + e[0], w: sz[0], h: sz[1], asset: e[0] }); return; }
    sedMsg('بتتحمّل الصورة…'); socPhBlob(socZUrl(e[4])).then(function (b) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { var s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res({ src: c.toDataURL('image/jpeg', 0.9), w: c.width, h: c.height }); }; im.onerror = rej; im.src = b; }); })
      .then(function (r) { if (!ED) return; var L = ED.sel && sedL(ED.sel), m = $('#sedmsg');
        if (L && L.k === 'img') { L.src = r.src; L.crop = { z: 1, ox: 0.5, oy: 0.5 }; L.rights = 'zenha'; L.asset = e[0]; delete L.credit; sedChanged(); sedPanel(); }
        else { var W = ED.d.size[0] * (e[2] === 'صور أغلفة' ? 0.8 : 0.5); sedCenterAdd({ k: 'img', src: r.src, w: W, h: W * r.h / r.w, crop: { z: 1, ox: 0.5, oy: 0.5 }, rights: 'zenha', asset: e[0] }); sedPanel(); }
        if (m && !m.classList.contains('bad')) m.hidden = true; }, function () { sedMsg('⚠ تعذّر تحميل الصورة. اتأكد من الاتصال وجرّب تاني', 1); }); }
});
document.addEventListener('input', function (e) { if (!ED || e.target.id !== 'sedzq') return; SOCZ.q = e.target.value; clearTimeout(SOCZ.t); SOCZ.t = setTimeout(sedZRefresh, 150); });
window.SOCZM = SOC_ZMEDIA;      // للاختبارات
// 2.57 أسماء خانات «قوالب زنها ١٦٠» في لوحة النص
SOC_FD.one = 'النص الأول'; SOC_FD.two = 'النص الثاني'; SOC_FD.brand = 'اسم العيادة';
// 2.58 أسماء خانات «اقتباسات زنها»
SOC_FD.big = 'الكلام الكبير'; SOC_FD.tag = 'الهاشتاج'; SOC_FD.k1 = 'سطر صغير ١'; SOC_FD.k2 = 'سطر صغير ٢'; SOC_FD.k3 = 'سطر صغير ٣'; SOC_FD.side = 'السطر الجانبي';
SOC_FD.texture = 'ملمس الورق'; SOC_FD.paper = 'الورقة'; SOC_FD.card = 'الكرتونة'; SOC_FD.decor = 'وردة'; SOC_FD.frame = 'البرواز';
