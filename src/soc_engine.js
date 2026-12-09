// ================= 2.54 «مكتبة قوالب السوشيال»: محرك الرسم (Canvas)
// يرسم أي صفحة من طبقات عامة يولّدها tools/social/compile.js: box (خلفية، زوايا، حد، ظل، نقش)، text (أجزاء بأنماط، التفاف عربي، محاذاة، تمييز)، svg (رسمة بألوان الهوية)، img (صورة الأخصائي بقص).
// المكتبة تُحمَّل عند أول فتح فقط من /social/lib.json (فيها القوالب والرسومات والخطوط)، فلا تثقل البرنامج.
(function (root) {
  var SOC = { lib: null, ready: null, imgs: {}, onImg: null };
  var LIB_URL = function () { return location.protocol === 'file:' ? 'https://hessanu.ah6171317.workers.dev/social/lib.json' : '/social/lib.json'; };
  SOC.url = LIB_URL;
  SOC.PACKS = ['zn160.json', 'zq.json'];
  function b64buf(s) { var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  SOC.load = function () {
    if (SOC.ready) return SOC.ready;
    SOC.ready = fetch(SOC.url()).then(function (r) { if (!r.ok) throw new Error('lib ' + r.status); return r.json(); }).then(function (lib) {
      var fs = (lib.fontFiles || []).map(function (f) { try { var ff = new FontFace(f.fam, b64buf(f.b64), { weight: f.wt, unicodeRange: f.ur || 'U+0-10FFFF', display: 'block' }); document.fonts.add(ff); return ff.load().catch(function () {}); } catch (e) { return null; } });
      lib.fontFiles = null;
      // 2.57 حزمة «قوالب زنها ١٦٠» (zn160.json جنب lib.json)، و2.58 «اقتباسات زنها» (zq.json، فيها رسوماتها svgs): كل حزمة بتنضاف للمكتبة، ولو حزمة ماتحمّلتش الباقي بيشتغل عادي
      var zn = Promise.all(SOC.PACKS.map(function (f) { return fetch(SOC.url().replace(/[^/]*$/, '') + f).then(function (r) { if (!r.ok) throw new Error('pack ' + r.status); return r.json(); }).catch(function () { return null; }); })).then(function (zs) { zs.forEach(function (z) { if (!z) return;
        Object.keys(z.svgs || {}).forEach(function (k) { SOC.XEL[k] = z.svgs[k]; }); Object.keys(z.pal || {}).forEach(function (k) { lib.pal[k] = z.pal[k]; }); (z.tpl || []).forEach(function (t) { lib.tpl.push(t); }); Object.keys(z.fam || {}).forEach(function (k) { if (!lib.fam) lib.fam = {}; if (!lib.fam[k]) lib.fam[k] = z.fam[k]; }); }); });
      return Promise.all(fs.concat([zn])).then(function () { SOC.lib = lib; return lib; });
    });
    SOC.ready.catch(function () { SOC.ready = null; });
    return SOC.ready;
  };
  // ---------- الألوان
  SOC.pal = function (k) { var P = SOC.lib && SOC.lib.pal; return (P && (P[k] || P.zenha)) || {}; };
  function tok(pal, t) { return t === 'ci' ? (pal.ci || pal.ink) : pal[t]; }
  SOC.col = function (c, pal) { if (c == null) return null; if (typeof c === 'string') return c[0] === '@' ? tok(pal, c.slice(1)) : c; if (c.t) return tok(pal, c.t); return null; };
  // تباين WCAG
  function rgb(c) { if (!c) return [0, 0, 0, 1]; if (c[0] === '#') { var h = c.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1]; } var m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return [0, 0, 0, 1]; var p = m[1].split(',').map(function (x) { return parseFloat(x); }); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
  function lum(c) { var a = rgb(c).slice(0, 3).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
  function over(fg, bg) { var f = rgb(fg), b = rgb(bg); if (f[3] >= 1) return fg; return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(f[i] * f[3] + b[i] * (1 - f[3])); }).join(',') + ')'; }
  SOC.contrast = function (a, b) { var x = lum(over(a, b)), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  SOC.hex = function (c) { var p = rgb(c); return '#' + p.slice(0, 3).map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); };
  SOC.shade = function (c, k) { var p = rgb(c); return SOC.hex('rgb(' + p.slice(0, 3).map(function (v) { return k < 0 ? v * (1 + k) : v + (255 - v) * k; }).join(',') + ')'); };
  // أقرب درجة تحقق التباين المطلوب: تُغمّق اللون (أو تُفتّح) تدريجيًا
  SOC.fixContrast = function (fg, bg, min) { if (SOC.contrast(fg, bg) >= min) return fg; var dark = lum(bg) > 0.4; for (var k = 0.05; k <= 1; k += 0.05) { var c = SOC.shade(fg, dark ? -k : k); if (SOC.contrast(c, bg) >= min) return c; } return dark ? '#000000' : '#ffffff'; };
  // ---------- أشكال مساعدة
  function rr(g, x, y, w, h, r) { var R = Array.isArray(r) ? r : [r || 0, r || 0, r || 0, r || 0], m = Math.min(w, h) / 2, tr = Math.min(R[0], m), tl = Math.min(R[1], m), bl = Math.min(R[2], m), br = Math.min(R[3], m);
    g.beginPath(); g.moveTo(x + tl, y); g.lineTo(x + w - tr, y); tr ? g.arcTo(x + w, y, x + w, y + tr, tr) : g.lineTo(x + w, y); g.lineTo(x + w, y + h - br); br ? g.arcTo(x + w, y + h, x + w - br, y + h, br) : g.lineTo(x + w, y + h);
    g.lineTo(x + bl, y + h); bl ? g.arcTo(x, y + h, x, y + h - bl, bl) : g.lineTo(x, y + h); g.lineTo(x, y + tl); tl ? g.arcTo(x, y, x + tl, y, tl) : g.lineTo(x, y); g.closePath(); }
  SOC.rr = rr;
  var PT = {};
  function tile(k) { if (PT[k]) return PT[k]; var c = document.createElement('canvas'), g;
    if (k === 'linen') { c.width = 30; c.height = 30; g = c.getContext('2d'); for (var y = 0; y < 30; y += 5) { g.fillStyle = 'rgba(0,0,0,.025)'; g.fillRect(0, y, 30, 2); } for (var x = 0; x < 30; x += 6) { g.fillStyle = 'rgba(0,0,0,.02)'; g.fillRect(x, 0, 2, 30); } }
    if (k === 'grain') { c.width = 300; c.height = 300; g = c.getContext('2d'); var d = g.createImageData(300, 300), s = 7; for (var i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; d.data[i + 3] = Math.round((s / 2147483647) * 0.09 * 255 * 0.9); } g.putImageData(d, 0, 0); }
    return (PT[k] = c);
  }
  function pattern(g, k, x, y, w, h, base) {
    if (k === 'linen' || k === 'grain') { var p = g.createPattern(tile(k), 'repeat'); g.save(); g.translate(x, y); g.fillStyle = p; g.fillRect(0, 0, w, h); g.restore(); return; }
    if (k === 'wood') { var lg = g.createLinearGradient(0, y, 0, y + h); lg.addColorStop(0, '#b98352'); lg.addColorStop(1, '#a46d3f'); g.fillStyle = lg; g.fillRect(x, y, w, h);
      g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(3 * Math.PI / 180); var D = Math.hypot(w, h) / 2 + 60; for (var s = -D - (D % 60); s < D; s += 60) { g.fillStyle = 'rgba(80,40,10,.18)'; g.fillRect(s, -D, 3, 2 * D); g.fillStyle = 'rgba(255,220,180,.10)'; g.fillRect(s + 22, -D, 4, 2 * D); } g.restore(); return; }
    if (k === 'marble') { [[0.2, 0.3, 0.18, 0.4], [0.8, 0.7, 0.14, 0.45]].forEach(function (e) { var cx = x + e[0] * w, cy = y + e[1] * h, rx = Math.max(e[0], 1 - e[0]) * w * Math.SQRT2, ry = Math.max(e[1], 1 - e[1]) * h * Math.SQRT2; g.save(); g.translate(cx, cy); g.scale(1, ry / rx); var rg = g.createRadialGradient(0, 0, 0, 0, 0, rx); rg.addColorStop(0, 'rgba(160,150,140,' + e[2] + ')'); rg.addColorStop(e[3], 'rgba(160,150,140,0)'); g.fillStyle = rg; g.fillRect(-cx + x, (-cy + y) * rx / ry, w, h * rx / ry); g.restore(); });
      g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(35 * Math.PI / 180); var D2 = Math.hypot(w, h) / 2 + 190; g.fillStyle = 'rgba(150,140,130,.10)'; for (var t = -D2; t < D2; t += 190) g.fillRect(-D2, t + 80, 2 * D2, 2); g.restore(); return; }
    if (k === 'tile') { g.fillStyle = 'rgba(255,255,255,.18)'; for (var ty = 0; ty < h; ty += 135) g.fillRect(x, y + ty, w, 2); for (var tx = 0; tx < w; tx += 135) g.fillRect(x + tx, y, 2, h); return; }
    if (k === 'lined') { g.fillStyle = 'rgba(0,0,0,.05)'; for (var ly = 75; ly < h; ly += 77) g.fillRect(x, y + ly, w, 2); }
  }
  // ---------- الصور: رسومات SVG بألوان الهوية، وصور الأخصائي
  // 2.55 عناصر إضافية (src/soc_xel_data.js) بمفتاح نصي 'x:<id>' بدل رقم في lib.svgs
  SOC.XEL = {}; if (typeof SOC_XEL_DATA !== 'undefined') ['sh', 'ic', 'orn'].forEach(function (k) { SOC_XEL_DATA[k].forEach(function (e) { SOC.XEL[e[0]] = e[2]; }); });
  // 2.56 «مكتبة زنها» (src/soc_zmedia_data.js): أيقونات وأشكال بمفتاح 'x:z-<id>'
  if (typeof SOC_ZMEDIA !== 'undefined') ['zi', 'zs'].forEach(function (k) { SOC_ZMEDIA[k].forEach(function (e) { SOC.XEL['z-' + e[0]] = e[4]; }); });
  SOC.svgSrc = function (i, pal) { var s = (typeof i === 'string' ? SOC.XEL[i.slice(2)] : SOC.lib.svgs[i]) || ''; return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace(/\{([a-z0-9]+)\}/g, function (m, k) { return tok(pal, k) || '#000'; })); };
  SOC.image = function (src) { var im = SOC.imgs[src]; if (im) return im; im = new Image(); im.decoding = 'async'; im.onload = function () { im._ok = 1; if (SOC.onImg) SOC.onImg(); }; im.onerror = function () { im._bad = 1; }; im.src = src; SOC.imgs[src] = im; var ks = Object.keys(SOC.imgs); if (ks.length > 600) delete SOC.imgs[ks[0]]; return im; };
  // 2.57 صور «مكتبة زنها» داخل القوالب (L.media = 'photos/photo-NNN.webp'): fetch ثم blob عشان سياسة img-src وعشان التصدير مايتلوّثش
  SOC.mediaUrl = function (f) { return SOC.url().replace(/[^/]*$/, '') + 'media/' + f; };
  var MP = {}; SOC.mediaLoad = function (f) { if (MP[f]) return MP[f]; MP[f] = fetch(SOC.mediaUrl(f)).then(function (r) { if (!r.ok) throw new Error('media ' + r.status); return r.blob(); }).then(function (b) { var u = URL.createObjectURL(b), im = SOC.image(u); SOC.imgs['m:' + f] = im;
      return im._ok ? im : new Promise(function (res) { var o = im.onload; im.onload = function () { o && o(); res(im); }; im.onerror = function () { im._bad = 1; res(im); }; }); }).catch(function () { var im = new Image(); im._bad = 1; SOC.imgs['m:' + f] = im; return im; }); return MP[f]; };
  SOC.media = function (f) { var im = SOC.imgs['m:' + f]; if (im) return im; SOC.mediaLoad(f); return { _ok: 0 }; };
  // ---------- النص: أجزاء → كلمات → أسطر (التفاف عربي يطابق المتصفح)
  function font(L, r) { return (r.wt || L.wt || 400) + ' ' + (r.s || L.s) + 'px "' + (r.f || L.f || 'Plex') + '"'; }
  SOC.runs = function (L, ctx) { var b = ctx && ctx.brand || {}, rl = L.role;
    if (rl === 'name' && b.name) return [{ t: b.name }]; if (rl === 'clinic' && b.clinic != null) return [{ t: b.clinic }]; if (rl === 'handle' && b.handle != null) return [{ t: b.handle }];
    if (rl === 'logo' && L.k === 'text' && b.ini) return [{ t: b.ini }]; if (rl === 'pager' && ctx && ctx.n) return [{ t: ar(ctx.i + 1) + ' من ' + ar(ctx.n) }]; return L.runs || []; };
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  SOC.ar = ar;
  var MC = null; function mg() { return MC || (MC = document.createElement('canvas').getContext('2d')); }
  // 2.55 خطوط عربية إضافية مجانية (رخصة OFL، الملفات في /social/fonts/ والرخصة OFL.txt جنبها): مش جوه lib.json،
  // كل عائلة بتتحمّل لوحدها أول ما تتختار أو أول ما تصميم يستخدمها، بـ fetch ثم FontFace (السياسة font-src data: بس، فمفيش url())
  SOC.XF = {"Playpen":{"v":[100,800],"f":[["playpen-sans-arabic-arabic-wght-normal.woff2","100 800","a"],["playpen-sans-arabic-latin-wght-normal.woff2","100 800","l"]]},"Blaka":{"w":[400],"f":[["blaka-arabic-400-normal.woff2","400","a"],["blaka-latin-400-normal.woff2","400","l"]]},"Cairo":{"v":[200,1000],"f":[["cairo-arabic-wght-normal.woff2","200 1000","a"],["cairo-latin-wght-normal.woff2","200 1000","l"]]},"Noto Kufi":{"v":[100,900],"f":[["noto-kufi-arabic-arabic-wght-normal.woff2","100 900","a"],["noto-kufi-arabic-latin-wght-normal.woff2","100 900","l"]]},"Readex Pro":{"v":[160,700],"f":[["readex-pro-arabic-wght-normal.woff2","160 700","a"],["readex-pro-latin-wght-normal.woff2","160 700","l"]]},"Noto Sans":{"v":[100,900],"f":[["noto-sans-arabic-arabic-wght-normal.woff2","100 900","a"],["noto-sans-arabic-latin-wght-normal.woff2","100 900","l"]]},"Changa":{"v":[200,800],"f":[["changa-arabic-wght-normal.woff2","200 800","a"],["changa-latin-wght-normal.woff2","200 800","l"]]},"Mada":{"v":[200,900],"f":[["mada-arabic-wght-normal.woff2","200 900","a"],["mada-latin-wght-normal.woff2","200 900","l"]]},"Rubik":{"v":[300,900],"f":[["rubik-arabic-wght-normal.woff2","300 900","a"],["rubik-latin-wght-normal.woff2","300 900","l"]]},"Baloo Bhaijaan":{"v":[400,800],"f":[["baloo-bhaijaan-2-arabic-wght-normal.woff2","400 800","a"],["baloo-bhaijaan-2-latin-wght-normal.woff2","400 800","l"]]},"Vazirmatn":{"v":[100,900],"f":[["vazirmatn-arabic-wght-normal.woff2","100 900","a"],["vazirmatn-latin-wght-normal.woff2","100 900","l"]]},"Kufam":{"v":[400,900],"f":[["kufam-arabic-wght-normal.woff2","400 900","a"],["kufam-latin-wght-normal.woff2","400 900","l"]]},"Lemonada":{"v":[300,700],"f":[["lemonada-arabic-wght-normal.woff2","300 700","a"],["lemonada-latin-wght-normal.woff2","300 700","l"]]},"Markazi":{"v":[400,700],"f":[["markazi-text-arabic-wght-normal.woff2","400 700","a"],["markazi-text-latin-wght-normal.woff2","400 700","l"]]},"Tajawal":{"w":[400,700,800],"f":[["tajawal-arabic-400-normal.woff2","400","a"],["tajawal-latin-400-normal.woff2","400","l"],["tajawal-arabic-700-normal.woff2","700","a"],["tajawal-latin-700-normal.woff2","700","l"],["tajawal-arabic-800-normal.woff2","800","a"],["tajawal-latin-800-normal.woff2","800","l"]]},"Almarai":{"w":[400,700,800],"f":[["almarai-arabic-400-normal.woff2","400","a"],["almarai-latin-400-normal.woff2","400","l"],["almarai-arabic-700-normal.woff2","700","a"],["almarai-latin-700-normal.woff2","700","l"],["almarai-arabic-800-normal.woff2","800","a"],["almarai-latin-800-normal.woff2","800","l"]]},"Zain":{"w":[400,700,800],"f":[["zain-arabic-400-normal.woff2","400","a"],["zain-latin-400-normal.woff2","400","l"],["zain-arabic-700-normal.woff2","700","a"],["zain-latin-700-normal.woff2","700","l"],["zain-arabic-800-normal.woff2","800","a"],["zain-latin-800-normal.woff2","800","l"]]},"Rakkas":{"w":[400],"f":[["rakkas-arabic-400-normal.woff2","400","a"],["rakkas-latin-400-normal.woff2","400","l"]]},"Jomhuria":{"w":[400],"f":[["jomhuria-arabic-400-normal.woff2","400","a"],["jomhuria-latin-400-normal.woff2","400","l"]]},"Katibeh":{"w":[400],"f":[["katibeh-arabic-400-normal.woff2","400","a"],["katibeh-latin-400-normal.woff2","400","l"]]},"Scheherazade":{"w":[400,700],"f":[["scheherazade-new-arabic-400-normal.woff2","400","a"],["scheherazade-new-latin-400-normal.woff2","400","l"],["scheherazade-new-arabic-700-normal.woff2","700","a"],["scheherazade-new-latin-700-normal.woff2","700","l"]]},"Lateef":{"w":[400,700],"f":[["lateef-arabic-400-normal.woff2","400","a"],["lateef-latin-400-normal.woff2","400","l"],["lateef-arabic-700-normal.woff2","700","a"],["lateef-latin-700-normal.woff2","700","l"]]},"Harmattan":{"w":[400,700],"f":[["harmattan-arabic-400-normal.woff2","400","a"],["harmattan-latin-400-normal.woff2","400","l"],["harmattan-arabic-700-normal.woff2","700","a"],["harmattan-latin-700-normal.woff2","700","l"]]},"Aref Ruqaa":{"w":[400,700],"f":[["aref-ruqaa-arabic-400-normal.woff2","400","a"],["aref-ruqaa-latin-400-normal.woff2","400","l"],["aref-ruqaa-arabic-700-normal.woff2","700","a"],["aref-ruqaa-latin-700-normal.woff2","700","l"]]},"Mirza":{"w":[400,700],"f":[["mirza-arabic-400-normal.woff2","400","a"],["mirza-latin-400-normal.woff2","400","l"],["mirza-arabic-700-normal.woff2","700","a"],["mirza-latin-700-normal.woff2","700","l"]]}};
  var XR = { a: 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F,U+0660-0669', l: 'U+0000-00FF,U+2000-206F,U+2190-21FF,U+2212' };
  SOC.xf = {}; var XP = {};
  SOC.fontUrl = function (fn) { return SOC.url().replace(/[^/]*$/, '') + 'fonts/' + fn; };
  SOC.useFont = function (fam) {
    var X = SOC.XF[fam]; if (!X || SOC.xf[fam] === 2) return Promise.resolve(true); if (XP[fam]) return XP[fam]; SOC.xf[fam] = 1;
    XP[fam] = Promise.all(X.f.map(function (f) { return fetch(SOC.fontUrl(f[0])).then(function (r) { if (!r.ok) throw new Error('font ' + r.status); return r.arrayBuffer(); }).then(function (buf) {
      var ff = new FontFace(fam, buf, { weight: f[1], unicodeRange: XR[f[2]], display: 'block' }); document.fonts.add(ff); return ff.load(); }); }))
      .then(function () { SOC.xf[fam] = 2; MW = {}; MT = {}; if (SOC.onImg) SOC.onImg(); return true; }, function () { SOC.xf[fam] = 3; XP[fam] = null; return false; });
    return XP[fam];
  };
  // الخط جاهز للرسم؟ (لو لأ بيبدأ تحميله، والرسم بيتعاد لما يخلص)
  SOC.fontOk = function (fam) { if (!SOC.XF[fam] || SOC.xf[fam] >= 2) return true; if (!SOC.xf[fam]) SOC.useFont(fam); return false; };
  function layerFams(L) { var o = {}; if (L.k !== 'text') return []; o[L.f || 'Plex'] = 1; (L.runs || []).forEach(function (r) { if (r.f) o[r.f] = 1; }); return Object.keys(o); }
  // أقرب وزن متاح للخطوط اللي أوزانها ثابتة (رقّاص وجمهورية وكتيبة وزن واحد)
  SOC.nearWt = function (fam, wt) { var X = SOC.XF[fam]; if (!X) return wt; if (X.v) return Math.max(X.v[0], Math.min(X.v[1], wt)); return X.w.reduce(function (b, w) { return Math.abs(w - wt) < Math.abs(b - wt) ? w : b; }, X.w[0]); };
  var MW = {}; function mw(g, f, t) { var k = f + '|' + t, v = MW[k]; if (v == null) { g.font = f; v = MW[k] = g.measureText(t).width; } return v; }
  var MT = {}; function metr(f) { var m = MT[f]; if (m) return m; var g = mg(); g.font = f; var q = g.measureText('مثال'); return (MT[f] = { A: q.fontBoundingBoxAscent || 0.8 * parseFloat(f.split(' ')[1]), D: q.fontBoundingBoxDescent || 0.3 * parseFloat(f.split(' ')[1]) }); }
  SOC.layout = function (L, ctx) {
    var g = mg(), runs = SOC.runs(L, ctx), pad = L.pad || [0, 0, 0, 0], maxW = Math.max(10, (L.hug ? (L.maxw || L.w) : L.w) - pad[1] - pad[3]) + 0.05, lines = [], cur = { segs: [], w: 0 }, words = [], word = null;
    runs.forEach(function (r) { if (r.t === '\n') { if (word) words.push(word); word = null; words.push({ br: 1 }); return; } String(r.t).split(/( )/).forEach(function (p) { if (!p) return; var f = font(L, r), w = mw(g, f, p), sg = { t: p, r: r, f: f, w: w };
      if (p === ' ') { if (word) words.push(word); word = null; words.push({ sp: 1, segs: [sg], w: w }); } else { if (!word) word = { segs: [], w: 0 }; word.segs.push(sg); word.w += w; } }); });
    if (word) words.push(word);
    var push = function () { while (cur.segs.length && cur.segs[cur.segs.length - 1].t === ' ') cur.w -= cur.segs.pop().w; lines.push(cur); cur = { segs: [], w: 0 }; };
    words.forEach(function (wd) { if (wd.br) { push(); return; } if (wd.sp) { if (cur.segs.length) { cur.segs = cur.segs.concat(wd.segs); cur.w += wd.w; } return; }
      if (!L.nw && cur.w + wd.w > maxW && cur.segs.some(function (s) { return s.t !== ' '; })) push(); cur.segs = cur.segs.concat(wd.segs); cur.w += wd.w; });
    push();
    if (L.ell && lines.length && lines[0].w > maxW) { var ln = lines[0], f0 = ln.segs.length ? ln.segs[0].f : font(L, {}), ellw = mw(g, f0, '…'); while (ln.segs.length && ln.w + ellw > maxW) { var sg = ln.segs[ln.segs.length - 1]; if (sg.t.length > 1) { var nt = sg.t.slice(0, -1); ln.w -= sg.w; sg.t = nt; sg.w = mw(g, sg.f, nt); ln.w += sg.w; } else ln.w -= ln.segs.pop().w; } ln.segs.push({ t: '…', r: {}, f: f0, w: ellw }); ln.w += ellw; lines = [ln]; }
    var tw = lines.reduce(function (a, l) { return Math.max(a, l.w); }, 0), lh = L.lh || L.s * 1.3, x = L.x, w = L.w, h = L.h, y = L.y, n = lines.length;
    if (L.hug) { var nw = Math.min(L.maxw || 1e9, Math.ceil(tw) + pad[1] + pad[3]); if (L.an === 'r') x = L.x + L.w - nw; else if (L.an === 'c') x = L.x + (L.w - nw) / 2; w = nw; }
    var need = pad[0] + pad[2] + n * lh + (L.va === 'm' ? 0 : Math.max(0, L.ly || 0)); if (need > h + 0.5 && (n > (L.lines || 1) || L.fill)) h = need;
    return { x: x, y: y, w: w, h: h, lines: lines, lh: lh, tw: tw, n: n, over: n > (L.lines || 1) };
  };
  // ترتيب العرض ثنائي الاتجاه لسطر عربي (جزء مبسّط من خوارزمية Unicode Bidi): الإنجليزي والأرقام اللاتينية وما بينهم بيتقروا شمال→يمين جوه السطر العربي، زي المتصفح
  function bidiType(t) { if (/[A-Za-z\u00C0-\u024F]/.test(t)) return 'L'; if (/[\u0600-\u065F\u066E-\u06EF\u06FA-\u06FF\u0750-\u077F\uFB50-\uFEFF]/.test(t)) return 'R'; if (/^[0-9][0-9.,:%+\-/]*$/.test(t) || /^[+\-][0-9]/.test(t)) return 'EN'; if (/[\u0660-\u0669\u06F0-\u06F9]/.test(t)) return 'AN'; return 'N'; }
  function bidiVisual(segs) { var ty = segs.map(function (s) { return bidiType(s.t); }), last = 'R', i, j;
    for (i = 0; i < ty.length; i++) { if (ty[i] === 'L' || ty[i] === 'R') last = ty[i]; else if (ty[i] === 'EN' && last === 'L') ty[i] = 'L'; }
    var st = function (x) { return x === 'L' ? 'L' : x === 'N' ? '' : 'R'; };
    for (i = 0; i < ty.length; i++) if (ty[i] === 'N') { var a = 'R', b = 'R'; for (j = i - 1; j >= 0; j--) if (st(ty[j])) { a = st(ty[j]); break; } for (j = i + 1; j < ty.length; j++) if (st(ty[j])) { b = st(ty[j]); break; } ty[i] = a === 'L' && b === 'L' ? 'L' : 'R'; }
    var lv = ty.map(function (x) { return x === 'R' ? 1 : 2; }), ord = segs.map(function (s, k) { return k; });
    for (var l = 2; l >= 1; l--) { i = 0; while (i < ord.length) { if (lv[ord[i]] >= l) { j = i; while (j < ord.length && lv[ord[j]] >= l) j++; var part = ord.slice(i, j).reverse(); Array.prototype.splice.apply(ord, [i, j - i].concat(part)); i = j; } else i++; } }
    return ord.map(function (k) { return segs[k]; }); }
  SOC.bidiVisual = bidiVisual;
  function drawText(g, L, ctx, P, lo) {
    var pad = L.pad || [0, 0, 0, 0], lh = lo.lh, n = lo.lines.length, x0 = lo.x + pad[3], x1 = lo.x + lo.w - pad[1], base = metr(font(L, {})), top;
    if (L.va === 'm') top = lo.y + pad[0] + (lo.h - pad[0] - pad[2] - n * lh) / 2; else top = lo.y + pad[0] + (L.ly || 0);
    var rtl = !L.ltr, al = L.al || 'right', col = SOC.col(L.c, P) || '#000', hl = tok(P, 'hl') || 'rgba(255,220,0,.5)';
    lo.lines.forEach(function (ln, i) {
      var bl = top + i * lh + (lh - (base.A + base.D)) / 2 + base.A, start;
      if (rtl) { start = al === 'center' ? x1 - (x1 - x0 - ln.w) / 2 : al === 'left' ? x0 + ln.w : x1; } else { start = al === 'center' ? x0 + (x1 - x0 - ln.w) / 2 : al === 'right' ? x1 - ln.w : x0; }
      var cx = rtl ? start - ln.w : start, vis = rtl ? bidiVisual(ln.segs) : ln.segs; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      vis.forEach(function (sg) { var sx = cx; var bt = bidiType(sg.t); g.direction = bt === 'L' || bt === 'EN' ? 'ltr' : 'rtl';
        if (sg.r.hl) { var m = metr(sg.f); g.fillStyle = hl; g.fillRect(sx - 0.5, bl - m.A + 0.58 * (m.A + m.D), sg.w + 1, 0.34 * (m.A + m.D)); }
        if (sg.t !== ' ') { g.font = sg.f; g.fillStyle = SOC.col(sg.r.c, P) || col; g.fillText(sg.t, sx, bl); }
        cx += sg.w; });
      if (L.st) { g.fillStyle = SOC.col(L.st.c, P) || col; g.fillRect(rtl ? start - ln.w : start, bl - 0.3 * L.s - L.st.w / 2, ln.w, L.st.w); }
    });
  }
  // ---------- رسم طبقة
  function shadowOf(g, sh, P, k) { g.shadowColor = SOC.col(sh.c, P) || 'rgba(0,0,0,.1)'; g.shadowBlur = sh.b * k; g.shadowOffsetX = sh.x * k; g.shadowOffsetY = sh.y * k; }
  function noShadow(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; }
  function boxPaint(g, L, P, x, y, w, h, k) {
    var fill = SOC.col(L.fill, P);
    if (L.sh && L.sh.s && !L.sh.b) { g.fillStyle = SOC.col(L.sh.c, P) || '#fff'; rr(g, x - L.sh.s, y - L.sh.s, w + 2 * L.sh.s, h + 2 * L.sh.s, Array.isArray(L.rad) ? L.rad.map(function (r) { return r + L.sh.s; }) : (L.rad || 0) + L.sh.s); g.fill(); }
    else if (L.sh && (fill || L.pat)) { g.save(); shadowOf(g, L.sh, P, k); g.fillStyle = fill || '#fff'; rr(g, x, y, w, h, L.rad); g.fill(); g.restore(); }
    if (fill) { g.fillStyle = fill; rr(g, x, y, w, h, L.rad); g.fill(); }
    if (L.pat) { g.save(); rr(g, x, y, w, h, L.rad); g.clip(); if (L.blend) g.globalCompositeOperation = L.blend; pattern(g, L.pat, x, y, w, h, fill); g.restore(); }
    var bd = L.bd; if (bd && bd.w) { g.save(); g.strokeStyle = SOC.col(bd.c, P) || '#000'; g.lineWidth = bd.w; if (bd.d === 1) g.setLineDash([bd.w * 3, bd.w * 2]); else if (bd.d === 2) { g.setLineDash([0.1, bd.w * 2]); g.lineCap = 'round'; } rr(g, x + bd.w / 2, y + bd.w / 2, w - bd.w, h - bd.w, Array.isArray(L.rad) ? L.rad.map(function (r) { return Math.max(0, r - bd.w / 2); }) : Math.max(0, (L.rad || 0) - bd.w / 2)); g.stroke(); g.restore(); }
    else if (bd && bd.sides) { bd.sides.forEach(function (s, i) { if (!s) return; g.fillStyle = SOC.col(s[1], P) || '#000'; var t = s[0]; if (s[2]) { g.save(); g.strokeStyle = g.fillStyle; g.lineWidth = t; g.setLineDash([t * 3, t * 2]); g.beginPath(); if (i === 0 || i === 2) { var yy = i === 0 ? y + t / 2 : y + h - t / 2; g.moveTo(x, yy); g.lineTo(x + w, yy); } else { var xx = i === 1 ? x + w - t / 2 : x + t / 2; g.moveTo(xx, y); g.lineTo(xx, y + h); } g.stroke(); g.restore(); return; }
      if (i === 0) g.fillRect(x, y, w, t); if (i === 1) g.fillRect(x + w - t, y, t, h); if (i === 2) g.fillRect(x, y + h - t, w, t); if (i === 3) g.fillRect(x, y, t, h); }); }
  }
  // ---------- 2.55 إطارات الصور (أشكال قص وإطارات جاهزة) والخطوط والفواصل
  SOC.MASKS = { circle: 'M50 0a50 50 0 1 1 0 100a50 50 0 1 1 0-100z', arch: 'M0 100V50a50 50 0 0 1 100 0v50z', archin: 'M0 0h100v100H0V60a50 50 0 0 0 0 0z',
    heart: 'M50 96L9 55C-6 39 3 8 27 8c11 0 18 6 23 13 5-7 12-13 23-13 24 0 33 31 18 47z', star: 'M50 2l14 31 34 4-25 23 7 34-30-17-30 17 7-34L2 37l34-4z',
    hex: 'M25 3h50l25 47-25 47H25L0 50z', diamond: 'M50 0l50 50-50 50L0 50z', oct: 'M30 0h40l30 30v40l-30 30H30L0 70V30z', drop: 'M50 0C50 0 95 45 95 66a45 34 0 0 1-90 0C5 45 50 0 50 0z',
    blob1: 'M78 18c12 11 18 30 12 47S66 94 47 95 9 84 5 63 12 22 30 11s36-4 48 7z', blob2: 'M70 8c16 6 27 24 25 42s-10 38-28 44-40 0-52-15S2 42 12 25 54 2 70 8z',
    leaf: 'M0 100C0 40 40 0 100 0c0 60-40 100-100 100z', pill: 'M25 0h50a25 25 0 0 1 0 100H25A25 25 0 0 1 25 0z', tri: 'M50 0l50 100H0z', cloud: 'M25 90a24 24 0 0 1-4-48 30 30 0 0 1 58-6 26 26 0 0 1-3 54z' };
  var FRM = { polaroid: [0.06, 0.06, 0.06, 0.22], phone: [0.05, 0.035, 0.05, 0.035], tablet: [0.06, 0.06, 0.06, 0.06], browser: [0, 0.1, 0, 0], film: [0.04, 0.16, 0.04, 0.16], stamp: [0.08, 0.08, 0.08, 0.08], card: [0.035, 0.035, 0.035, 0.035], tape: [0, 0, 0, 0], torn: [0, 0, 0, 0] };
  function frameIn(L, x, y, w, h) { var f = FRM[L.frm]; if (!f) return { x: x, y: y, w: w, h: h }; var m = Math.min(w, h); return { x: x + f[0] * m, y: y + f[1] * (L.frm === 'browser' || L.frm === 'film' ? h : m), w: w - (f[0] + f[2]) * m, h: h - (L.frm === 'browser' || L.frm === 'film' ? (f[1] + f[3]) * h : (f[1] + f[3]) * m) }; }
  function clipTo(g, L, x, y, w, h) { if (L.mask && SOC.MASKS[L.mask]) { var p = new Path2D(); p.addPath(new Path2D(SOC.MASKS[L.mask]), new DOMMatrix([w / 100, 0, 0, h / 100, x, y])); g.clip(p); return; }
    if (L.frm === 'torn') { var q = new Path2D(), n = 26, j; q.moveTo(x, y + h * 0.02); for (j = 1; j <= n; j++) q.lineTo(x + w * j / n, y + h * (j % 2 ? 0.0 : 0.035)); for (j = 1; j <= n; j++) q.lineTo(x + w - w * j / n, y + h - h * (j % 2 ? 0.0 : 0.035)); q.closePath(); g.clip(q); return; }
    rr(g, x, y, w, h, L.frm === 'phone' ? Math.min(w, h) * 0.09 : L.frm === 'browser' ? [0, 0, Math.min(w, h) * 0.03, Math.min(w, h) * 0.03] : L.rad || 0); g.clip(); }
  function placeholder(g, x, y, w, h) { var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#CFE6F7'); gr.addColorStop(1, '#EAF5FC'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = '#fff'; var cx = x + w * 0.62, cy = y + h * 0.26, r = Math.min(w, h) * 0.07; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.arc(cx + r * 1.1, cy + r * 0.2, r * 0.8, 0, 7); g.arc(cx - r * 1.1, cy + r * 0.3, r * 0.7, 0, 7); g.fill();
    g.fillStyle = '#C9DB8E'; g.beginPath(); g.moveTo(x, y + h * 0.7); g.bezierCurveTo(x + w * 0.3, y + h * 0.55, x + w * 0.6, y + h * 0.75, x + w, y + h * 0.62); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill();
    g.fillStyle = '#8FA33B'; g.beginPath(); g.moveTo(x, y + h * 0.82); g.bezierCurveTo(x + w * 0.35, y + h * 0.7, x + w * 0.7, y + h * 0.9, x + w, y + h * 0.78); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill(); }
  function frameBack(g, L, P, x, y, w, h, fr, k) { var m = Math.min(w, h), f = L.frm; g.save();
    if (f === 'polaroid' || f === 'card' || f === 'stamp') { g.shadowColor = 'rgba(0,0,0,.22)'; g.shadowBlur = m * 0.04 * k; g.shadowOffsetY = m * 0.015 * k; g.fillStyle = SOC.col(L.fill, P) || '#fff';
      if (f === 'stamp') { var p = new Path2D(), r = m * 0.022, st = r * 2.4, i, n; p.rect(x, y, w, h); g.fill(p); noShadow(g); g.globalCompositeOperation = 'destination-out'; n = Math.floor(w / st); for (i = 0; i <= n; i++) { g.beginPath(); g.arc(x + i * w / n, y, r, 0, 7); g.arc(x + i * w / n, y + h, r, 0, 7); g.fill(); } n = Math.floor(h / st); for (i = 0; i <= n; i++) { g.beginPath(); g.arc(x, y + i * h / n, r, 0, 7); g.arc(x + w, y + i * h / n, r, 0, 7); g.fill(); } }
      else { rr(g, x, y, w, h, f === 'card' ? m * 0.03 : m * 0.01); g.fill(); } }
    else if (f === 'phone' || f === 'tablet') { g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = m * 0.04 * k; g.fillStyle = SOC.col(L.fill, P) || '#111418'; rr(g, x, y, w, h, m * (f === 'phone' ? 0.13 : 0.07)); g.fill(); }
    else if (f === 'browser') { g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = m * 0.04 * k; g.fillStyle = SOC.col(L.fill, P) || '#E9EDF2'; rr(g, x, y, w, h, m * 0.03); g.fill(); noShadow(g);
      ['#FF5F57', '#FEBC2E', '#28C840'].forEach(function (c, i) { g.fillStyle = c; g.beginPath(); g.arc(x + h * 0.05 + i * h * 0.045, y + h * 0.05, h * 0.014, 0, 7); g.fill(); }); g.fillStyle = '#fff'; rr(g, x + w * 0.25, y + h * 0.025, w * 0.5, h * 0.05, h * 0.025); g.fill(); }
    else if (f === 'film') { g.fillStyle = '#121212'; g.fillRect(x, y, w, h); g.fillStyle = '#F2EEE6'; var hw = h * 0.05, gap = hw * 1.9, n2 = Math.floor(w / gap); for (var j = 0; j < n2; j++) { rr(g, x + j * gap + gap * 0.3, y + h * 0.045, hw, h * 0.07, hw * 0.2); g.fill(); rr(g, x + j * gap + gap * 0.3, y + h * 0.885, hw, h * 0.07, hw * 0.2); g.fill(); } }
    g.restore(); }
  function frameFront(g, L, P, x, y, w, h, fr) { var m = Math.min(w, h);
    if (L.frm === 'phone') { g.fillStyle = '#111418'; rr(g, x + w * 0.36, fr.y + h * 0.012, w * 0.28, h * 0.03, h * 0.015); g.fill(); }
    if (L.frm === 'tape' || L.frm === 'polaroid') { g.save(); g.fillStyle = 'rgba(245,232,190,.82)'; [[x + w * 0.5, y, 0]].concat(L.frm === 'tape' ? [[x + w * 0.04, y + h * 0.04, -45], [x + w * 0.96, y + h * 0.96, -45]] : []).forEach(function (t) { g.save(); g.translate(t[0], t[1]); g.rotate((t[2] || -4) * Math.PI / 180); g.fillRect(-m * 0.14, -m * 0.035, m * 0.28, m * 0.07); g.restore(); }); g.restore(); } }
  // خطوط وفواصل مرسومة بالمحرك نفسه (حادة في أي مقاس): أفقي لو العرض أكبر، رأسي لو الطول أكبر
  SOC.LINES = ['solid', 'dash', 'dot', 'dashdot', 'double', 'wave', 'zig', 'arrow', 'arrow2', 'fade', 'round'];
  function drawLine(g, L, P, x, y, w, h) { var hz = w >= h, len = hz ? w : h, t = L.lw || 8, c = SOC.col(L.c || '@a1', P) || '#000', st = L.ln || 'solid';
    g.save(); if (hz) g.translate(x, y + h / 2); else { g.translate(x + w / 2, y); g.rotate(Math.PI / 2); }
    g.strokeStyle = c; g.fillStyle = c; g.lineWidth = t; g.lineCap = st === 'dot' || st === 'round' ? 'round' : 'butt'; g.beginPath();
    if (st === 'dash') g.setLineDash([t * 3, t * 2]); if (st === 'dot') g.setLineDash([0.01, t * 2.2]); if (st === 'dashdot') g.setLineDash([t * 4, t * 1.6, 0.01, t * 1.6]);
    var s0 = st === 'dot' || st === 'round' ? t / 2 : 0;
    if (st === 'double') { g.lineWidth = t / 2; g.moveTo(0, -t * 0.75); g.lineTo(len, -t * 0.75); g.moveTo(0, t * 0.75); g.lineTo(len, t * 0.75); g.stroke(); }
    else if (st === 'wave' || st === 'zig') { var A = t * 1.6, P2 = t * 6, n = Math.max(1, Math.round(len / P2)), pw = len / n; g.lineJoin = 'round'; g.lineCap = 'round'; g.moveTo(t / 2, 0);
      for (var i = 0; i < n; i++) { var x0 = i * pw; if (st === 'wave') g.bezierCurveTo(x0 + pw * 0.25, -A * 1.3, x0 + pw * 0.25, -A * 1.3, x0 + pw * 0.5, 0), g.bezierCurveTo(x0 + pw * 0.75, A * 1.3, x0 + pw * 0.75, A * 1.3, x0 + pw, 0); else g.lineTo(x0 + pw * 0.25, -A), g.lineTo(x0 + pw * 0.75, A), g.lineTo(x0 + pw, 0); } g.stroke(); }
    else if (st === 'fade') { var gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.strokeStyle = gr; g.moveTo(0, 0); g.lineTo(len, 0); g.stroke(); }
    else { var a = st === 'arrow' || st === 'arrow2', ah = t * 3.2; g.moveTo(st === 'arrow2' ? ah : s0, 0); g.lineTo(a ? len - ah : len - s0, 0); g.stroke(); g.setLineDash([]);
      if (a) { g.beginPath(); g.moveTo(len, 0); g.lineTo(len - ah * 1.2, -ah * 0.8); g.lineTo(len - ah * 1.2, ah * 0.8); g.fill(); } if (st === 'arrow2') { g.beginPath(); g.moveTo(0, 0); g.lineTo(ah * 1.2, -ah * 0.8); g.lineTo(ah * 1.2, ah * 0.8); g.fill(); } }
    g.restore(); }
  // ================= 2.60 QR: مصفوفة الكود من مكتبة qrcode-generator (MIT)، والرسم هنا بأشكال وألوان الهوية
  // الطبقة {k:'qr', q:النص، dot:شكل النقط، eye/eyi:شكل العين من برّه وجوّه، c/c2:اللون وتدرّجه، ce:لون العيون، bg:الخلفية أو 'none'، frm:الإطار، fc/ft:لون الإطار ونصّه، lab:نص الإطار، lg:شعار العيادة في النص}
  var QRM = {};
  SOC.qrMat = function (q, ec) { var key = (ec || 'M') + '|' + q, M = QRM[key]; if (M) return M; if (typeof qrcode !== 'function' || !q) return null;
    try { var o = qrcode(0, ec || 'M'); o.addData(String(q), 'Byte'); o.make(); var n = o.getModuleCount(), a = []; for (var r = 0; r < n; r++) { a.push([]); for (var c = 0; c < n; c++) a[r].push(o.isDark(r, c) ? 1 : 0); } M = { n: n, a: a }; } catch (e) { M = { err: 1 }; }
    var ks = Object.keys(QRM); if (ks.length > 60) delete QRM[ks[0]]; return (QRM[key] = M); };
  SOC.QR_DOTS = ['sq', 'round', 'dot', 'dia', 'small', 'vbar', 'hbar', 'star'];
  SOC.QR_EYES = ['sq', 'round', 'circle', 'leaf', 'drop'];
  SOC.QR_EYI = ['sq', 'round', 'circle', 'leaf', 'dia'];
  SOC.QR_FRM = ['none', 'card', 'border', 'label', 'labeltop', 'bubble'];
  // مستطيل بزوايا [فوق يمين، فوق شمال، تحت شمال، تحت يمين] من غير beginPath (عشان مسارات كتير في fill واحدة)
  function rp(g, x, y, w, h, R) { var tl = R[1], tr = R[0], br = R[3], bl = R[2]; g.moveTo(x + tl, y); g.lineTo(x + w - tr, y); tr ? g.arcTo(x + w, y, x + w, y + tr, tr) : g.lineTo(x + w, y); g.lineTo(x + w, y + h - br); br ? g.arcTo(x + w, y + h, x + w - br, y + h, br) : g.lineTo(x + w, y + h);
    g.lineTo(x + bl, y + h); bl ? g.arcTo(x, y + h, x, y + h - bl, bl) : g.lineTo(x, y + h); g.lineTo(x, y + tl); tl ? g.arcTo(x, y, x + tl, y, tl) : g.lineTo(x, y); g.closePath(); }
  function starP(g, cx, cy, ro, ri, n) { for (var i = 0; i < n * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? ri : ro; if (i) g.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); else g.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } g.closePath(); }
  // شكل عين (مربع أو دائرة أو ورقة…) كمسار؛ hole=1 بيرسمه عكس الاتجاه عشان يبقى فتحة
  function eyeP(g, x, y, s, kind, pos) { var r;
    if (kind === 'circle') { g.moveTo(x + s, y + s / 2); g.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2); return; }
    if (kind === 'dia') { g.moveTo(x + s / 2, y); g.lineTo(x + s, y + s / 2); g.lineTo(x + s / 2, y + s); g.lineTo(x, y + s / 2); g.closePath(); return; }
    if (kind === 'star') { starP(g, x + s / 2, y + s / 2, s * 0.62, s * 0.3, 5); return; }
    r = kind === 'round' ? s * 0.3 : 0;
    if (kind === 'leaf') { r = s * 0.45; rp(g, x, y, s, s, pos ? [r, 0, r, 0] : [0, r, 0, r]); return; }
    if (kind === 'drop') { r = s * 0.5; rp(g, x, y, s, s, pos === 0 ? [r, r, r, 0] : pos === 1 ? [r, r, 0, r] : [0, r, r, r]); return; }
    rp(g, x, y, s, s, [r, r, r, r]); }
  function qrFill(g, L, P, x0, y0, S, key, def) { var c = SOC.col(L[key], P) || SOC.col(def, P) || '#000', c2 = key === 'c' && L.c2 ? SOC.col(L.c2, P) : null; if (!c2) return c;
    var gr = L.gd === 'r' ? g.createRadialGradient(x0 + S / 2, y0 + S / 2, S * 0.05, x0 + S / 2, y0 + S / 2, S * 0.72) : g.createLinearGradient(x0, y0, x0 + S, y0 + S); gr.addColorStop(0, c); gr.addColorStop(1, c2); return gr; }
  // مقاس منطقة الكود جوه الطبقة حسب الإطار
  SOC.qrBox = function (L) { var w = L.w, h = L.h, f = L.frm || 'none', lb = f === 'label' || f === 'labeltop' || f === 'bubble', S = lb ? Math.min(w, h / 1.24) : Math.min(w, h), t = f === 'none' ? 0 : S * 0.045;
    var x = L.x + (w - S) / 2, y = lb ? (f === 'labeltop' ? L.y + h - S : L.y) : L.y + (h - S) / 2; return { x: x, y: y, S: S, t: t, lb: lb }; };
  function drawQR(g, L, P, ctx) { var M = SOC.qrMat(L.q || 'https://zenhapro.com', L.lg ? 'H' : (L.ec || 'M')), B = SOC.qrBox(L), f = L.frm || 'none', S = B.S, t = B.t, fc = SOC.col(L.fc || '@a1', P) || '#000', bg = L.bg === 'none' ? null : (SOC.col(L.bg || '#ffffff', P) || '#fff');
    var rad = S * 0.07;
    // الإطار
    if (B.lb) { var fy = f === 'labeltop' ? L.y : B.y, fh = L.h, lh = fh - S, ty = f === 'labeltop' ? L.y + lh / 2 + t / 2 : B.y + S + (lh - t) / 2;
      g.fillStyle = fc; g.beginPath(); rp(g, B.x, L.y, S, L.h, [rad, rad, rad, rad]); g.fill();
      if (f === 'bubble') { g.beginPath(); g.moveTo(B.x + S / 2 - S * 0.06, B.y + S - 1); g.lineTo(B.x + S / 2, B.y + S + S * 0.06); g.lineTo(B.x + S / 2 + S * 0.06, B.y + S - 1); g.fill(); }
      var txt = L.lab == null ? 'امسح الكود' : String(L.lab), fs = Math.min(lh * 0.46, S * 0.1); if (txt) { g.save(); g.fillStyle = SOC.col(L.ft || '@on1', P) || '#fff'; g.font = '700 ' + fs + 'px "' + (L.f && SOC.fontOk(L.f) ? L.f : 'Plex') + '", "Plex", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        var mw = S * 0.86, tw = g.measureText(txt).width; if (tw > mw) g.font = '700 ' + (fs * mw / tw) + 'px "Plex", sans-serif'; g.fillText(txt, B.x + S / 2, ty); g.restore(); }
      if (bg) { g.fillStyle = bg; g.beginPath(); rp(g, B.x + t, B.y + t, S - 2 * t, S - 2 * t, [rad * 0.6, rad * 0.6, rad * 0.6, rad * 0.6]); g.fill(); } }
    else if (f === 'border') { g.fillStyle = fc; g.beginPath(); rp(g, B.x, B.y, S, S, [rad, rad, rad, rad]); g.fill(); if (bg) { g.fillStyle = bg; g.beginPath(); rp(g, B.x + t, B.y + t, S - 2 * t, S - 2 * t, [rad * 0.6, rad * 0.6, rad * 0.6, rad * 0.6]); g.fill(); } }
    else if (bg) { g.fillStyle = bg; g.beginPath(); rp(g, B.x, B.y, S, S, f === 'card' ? [rad, rad, rad, rad] : [0, 0, 0, 0]); if (f === 'card') { g.save(); g.shadowColor = 'rgba(0,0,0,.16)'; g.shadowBlur = S * 0.04 * (ctx.k || 1); g.shadowOffsetY = S * 0.012 * (ctx.k || 1); g.fill(); g.restore(); } else g.fill(); }
    if (!M || M.err) { g.fillStyle = 'rgba(200,40,40,.85)'; g.font = '700 ' + S * 0.07 + 'px "Plex", sans-serif'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText(M && M.err ? 'النص طويل على QR' : 'QR', B.x + S / 2, B.y + S / 2); return; }
    var n = M.n, a = M.a, inner = S - 2 * t, qz = f === 'none' && !bg ? 0 : 2.5, m = inner / (n + 2 * qz), ox = B.x + t + qz * m, oy = B.y + t + qz * m, D = function (r, c) { return r >= 0 && c >= 0 && r < n && c < n && a[r][c] && !fin(r, c); };
    function fin(r, c) { return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7) || alg(r, c); }
    // علامات المحاذاة (٥×٥) بتترسم مربعات صريحة مهما كان شكل النقط، عشان القارئ يلاقيها
    var v = (n - 17) / 4, AP = [], an = v < 2 ? 0 : Math.floor(v / 7) + 2, st = v === 32 ? 26 : Math.ceil((n - 13) / (an * 2 - 2)) * 2; if (an) { AP.push(6); for (var ai = an - 1; ai > 0; ai--) AP.splice(1, 0, n - 7 - (an - 1 - ai) * st); }
    var AC = []; AP.forEach(function (r) { AP.forEach(function (c) { if (!((r === 6 && c === 6) || (r === 6 && c === n - 7) || (r === n - 7 && c === 6))) AC.push([r, c]); }); });
    function alg(r, c) { for (var i = 0; i < AC.length; i++) if (Math.abs(r - AC[i][0]) <= 2 && Math.abs(c - AC[i][1]) <= 2) return 1; return 0; }
    // مكان الشعار في النص (مربع فاضي)
    var logo = L.lg && ctx.brand && ctx.brand.logo ? SOC.image(ctx.brand.logo) : null, lz = logo ? Math.round(n * 0.22) | 1 : 0, l0 = (n - lz) / 2, inLogo = function (r, c) { return lz && r >= l0 - 0.5 && r < l0 + lz && c >= l0 - 0.5 && c < l0 + lz; };
    var dot = L.dot || 'sq'; g.fillStyle = qrFill(g, L, P, ox, oy, n * m, 'c', '@ink'); g.beginPath();
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) { if (!D(r, c) || inLogo(r, c)) continue; var px = ox + c * m, py = oy + r * m;
      if (dot === 'dot') { g.moveTo(px + m * 0.92, py + m / 2); g.arc(px + m / 2, py + m / 2, m * 0.46, 0, Math.PI * 2); }
      else if (dot === 'small') rp(g, px + m * 0.14, py + m * 0.14, m * 0.72, m * 0.72, [m * 0.1, m * 0.1, m * 0.1, m * 0.1]);
      else if (dot === 'dia') { g.moveTo(px + m / 2, py - m * 0.02); g.lineTo(px + m * 1.02, py + m / 2); g.lineTo(px + m / 2, py + m * 1.02); g.lineTo(px - m * 0.02, py + m / 2); g.closePath(); }
      else if (dot === 'star') starP(g, px + m / 2, py + m / 2, m * 0.6, m * 0.28, 4);
      else if (dot === 'vbar') { if (D(r - 1, c) && !inLogo(r - 1, c)) continue; var k2 = 1; while (D(r + k2, c) && !inLogo(r + k2, c)) k2++; rp(g, px + m * 0.1, py + m * 0.05, m * 0.8, m * k2 - m * 0.1, [m * 0.4, m * 0.4, m * 0.4, m * 0.4]); }
      else if (dot === 'hbar') { if (D(r, c - 1) && !inLogo(r, c - 1)) continue; var k3 = 1; while (D(r, c + k3) && !inLogo(r, c + k3)) k3++; rp(g, px + m * 0.05, py + m * 0.1, m * k3 - m * 0.1, m * 0.8, [m * 0.4, m * 0.4, m * 0.4, m * 0.4]); }
      else if (dot === 'round') { var u = D(r - 1, c), d = D(r + 1, c), lf = D(r, c - 1), rt = D(r, c + 1), q = m / 2; rp(g, px, py, m + 0.02, m + 0.02, [!u && !rt ? q : 0, !u && !lf ? q : 0, !d && !lf ? q : 0, !d && !rt ? q : 0]); }
      else g.rect(px, py, m + 0.02, m + 0.02); }
    g.fill();
    // العيون: حلقة ٧×٧ وقلب ٣×٣
    var ce = L.ce ? (SOC.col(L.ce, P) || g.fillStyle) : g.fillStyle, ci = L.ci ? (SOC.col(L.ci, P) || ce) : ce;
    [[0, 0, 0], [0, n - 7, 1], [n - 7, 0, 2]].forEach(function (e) { var ex = ox + e[1] * m, ey = oy + e[0] * m, ek = L.eye || 'sq';
      g.fillStyle = ce; g.beginPath(); eyeP(g, ex, ey, 7 * m, ek, e[2]); eyeP(g, ex + m, ey + m, 5 * m, ek, e[2]); g.fill('evenodd');
      g.fillStyle = ci; g.beginPath(); eyeP(g, ex + 2 * m, ey + 2 * m, 3 * m, L.eyi || 'sq', e[2]); g.fill(); });
    g.fillStyle = qrFill(g, L, P, ox, oy, n * m, 'c', '@ink'); g.beginPath(); AC.forEach(function (a2) { var ax = ox + (a2[1] - 2) * m, ay = oy + (a2[0] - 2) * m, ar = (L.dot === 'sq' || !L.dot) ? 0 : m * 0.9; rp(g, ax, ay, 5 * m, 5 * m, [ar, ar, ar, ar]); rp(g, ax + m, ay + m, 3 * m, 3 * m, [ar * 0.5, ar * 0.5, ar * 0.5, ar * 0.5]); rp(g, ax + 2 * m, ay + 2 * m, m, m, [0, 0, 0, 0]); }); g.fill('evenodd');
    if (logo) { var ls = lz * m, lx = ox + l0 * m, ly = oy + l0 * m; if (logo._ok) { g.save(); g.fillStyle = bg || '#fff'; g.beginPath(); rp(g, lx, ly, ls, ls, [ls * 0.18, ls * 0.18, ls * 0.18, ls * 0.18]); g.fill(); g.clip(); var s2 = Math.min(ls / logo.naturalWidth, ls / logo.naturalHeight) * 0.84; g.drawImage(logo, lx + (ls - logo.naturalWidth * s2) / 2, ly + (ls - logo.naturalHeight * s2) / 2, logo.naturalWidth * s2, logo.naturalHeight * s2); g.restore(); } else ctx.pending = 1; } }
  SOC.drawQR = drawQR;
  SOC.drawLayer = function (g, L, ctx) {
    if (L.hide || (L.guide && !ctx.guides)) return; if (L.k === 'text' && !layerFams(L).every(SOC.fontOk)) ctx.pending = 1; var P = ctx.pal, k = ctx.k || 1, lo = L.k === 'text' ? SOC.layout(L, ctx) : null, x = lo ? lo.x : L.x, y = lo ? lo.y : L.y, w = lo ? lo.w : L.w, h = lo ? lo.h : L.h;
    g.save(); if (L.o != null && L.o < 1) g.globalAlpha *= L.o;
    if (L.r) { var cx = x + w / 2, cy = y + h / 2; g.translate(cx, cy); g.rotate(L.r * Math.PI / 180); g.translate(-cx, -cy); }
    if (L.flip) { g.translate(x + w / 2, 0); g.scale(-1, 1); g.translate(-(x + w / 2), 0); }
    if (L.k === 'box') boxPaint(g, L, P, x, y, w, h, k);
    else if (L.k === 'svg') { var im = SOC.image(SOC.svgSrc(L.svg, L.c ? Object.assign({}, P, { a1: SOC.col(L.c, P) }) : P)); if (im._ok) g.drawImage(im, x, y, w, h); else ctx.pending = 1; }
    else if (L.k === 'img') { var fr = frameIn(L, x, y, w, h); if (L.frm) frameBack(g, L, P, x, y, w, h, fr, k); else if (L.fill || L.bd) boxPaint(g, { fill: L.fill, rad: L.rad }, P, x, y, w, h, k);
      var pic = L.src ? SOC.image(L.src) : L.media ? SOC.media(L.media) : null; g.save(); clipTo(g, L, fr.x, fr.y, fr.w, fr.h);
      if (!pic || pic._bad) placeholder(g, fr.x, fr.y, fr.w, fr.h);
      else if (pic._ok) { var c = L.crop || { z: 1, ox: 0.5, oy: 0.5 }, iw = pic.naturalWidth, ih = pic.naturalHeight, s = (L.fit === 'contain' ? Math.min(fr.w / iw, fr.h / ih) : Math.max(fr.w / iw, fr.h / ih)) * (c.z || 1), dw = iw * s, dh = ih * s;
        g.drawImage(pic, fr.x + (fr.w - dw) * (c.ox == null ? 0.5 : c.ox), fr.y + (fr.h - dh) * (c.oy == null ? 0.5 : c.oy), dw, dh); } else ctx.pending = 1;
      g.restore(); if (L.frm) frameFront(g, L, P, x, y, w, h, fr); if (L.bd) boxPaint(g, { bd: L.bd, rad: L.rad }, P, x, y, w, h, k); }
    else if (L.k === 'line') drawLine(g, L, P, x, y, w, h);
    else if (L.k === 'qr') drawQR(g, L, P, ctx);
    else if (L.k === 'text') {
      var logo = L.role === 'logo' && ctx.brand && ctx.brand.logo; if (L.fill || L.bd || L.sh || L.pat) boxPaint(g, L, P, x, y, w, h, k);
      if (logo) { var li = SOC.image(ctx.brand.logo); if (li._ok) { g.save(); rr(g, x, y, w, h, L.rad); g.clip(); g.fillStyle = '#fff'; g.fillRect(x, y, w, h); var s2 = Math.min(w / li.naturalWidth, h / li.naturalHeight) * 0.86; g.drawImage(li, x + (w - li.naturalWidth * s2) / 2, y + (h - li.naturalHeight * s2) / 2, li.naturalWidth * s2, li.naturalHeight * s2); g.restore(); } else { ctx.pending = 1; drawText(g, L, ctx, P, lo); } }
      else drawText(g, L, ctx, P, lo);
    }
    g.restore();
  };
  // صفحة كاملة على سياق مقياسه k (k=1 ⇒ 1080 بكسل)
  SOC.drawPage = function (g, page, ctx) {
    var k = ctx.k || 1; ctx.pending = 0; g.save(); g.setTransform(k, 0, 0, k, 0, 0); noShadow(g); g.globalAlpha = 1;
    g.fillStyle = SOC.col(page.bg, ctx.pal) || '#fff'; g.fillRect(0, 0, page.w, page.h);
    g.beginPath(); g.rect(0, 0, page.w, page.h); g.clip();
    (page.L || []).forEach(function (L) { if (ctx.skip && ctx.skip === L.id) return; SOC.drawLayer(g, L, ctx); });
    g.restore(); return !ctx.pending;
  };
  // يرسم الصفحة بعد اكتمال الخطوط والصور (للتصدير والمصغرات)
  SOC.renderPage = function (page, ctx, scale) {
    var c = document.createElement('canvas'); c.width = Math.round(page.w * scale); c.height = Math.round(page.h * scale); var g = c.getContext('2d'), tries = 0;
    var ctx2 = Object.assign({}, ctx, { k: scale });
    var fams = {}, med = []; (page.L || []).forEach(function (L) { layerFams(L).forEach(function (f) { fams[f] = 1; }); if (L.k === 'img' && !L.src && L.media) med.push(SOC.mediaLoad(L.media)); });
    return Promise.all(Object.keys(fams).map(SOC.useFont).concat(med)).then(function () { return document.fonts.ready; }).then(function () { return new Promise(function (res) {
      (function go() { var ok = SOC.drawPage(g, page, ctx2); if (ok || tries++ > 60) res(c); else setTimeout(go, 50); })();
    }); });
  };
  root.SOC = SOC;
})(typeof window !== 'undefined' ? window : this);
